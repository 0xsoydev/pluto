"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { block, drop, follow, slugRedirect, stream, visibility as visibilityEnum } from "@/db/schema";
import { followRequestStatus } from "@/lib/access";
import { sanitizeCss } from "@/lib/css";
import { getViewer, hashToken, isUuid, relationOf } from "@/lib/data";
import { PRESETS, parseTokens, streamScope } from "@/lib/theme";

export type Result = { error?: string; ok?: string } | undefined;

const RESERVED = new Set(["api", "dashboard", "sign-in", "sign-out", "settings", "explore", "about", "help", "pluto", "admin", "www", "rss", "feed", "static", "_next"]);
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function me() {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  return viewer;
}

async function myStream() {
  const viewer = await me();
  const [s] = await db.select().from(stream).where(eq(stream.ownerId, viewer.id)).limit(1);
  if (!s) redirect("/dashboard");
  return s;
}

async function slugError(slug: string, streamId?: string) {
  if (!SLUG.test(slug) || slug.includes("--") || RESERVED.has(slug))
    return "Use 3 to 32 lowercase letters, numbers or single dashes";
  const [[taken], [moved]] = await Promise.all([
    db.select({ id: stream.id }).from(stream).where(eq(stream.slug, slug)).limit(1),
    db.select({ id: slugRedirect.streamId }).from(slugRedirect).where(eq(slugRedirect.slug, slug)).limit(1),
  ]);
  if ((taken && taken.id !== streamId) || (moved && moved.id !== streamId)) return "That address is taken";
  return null;
}

export async function createStream(_: Result, f: FormData): Promise<Result> {
  const viewer = await me();
  const slug = str(f, "slug").toLowerCase();
  const title = str(f, "title") || viewer.name;
  const error = await slugError(slug);
  if (error) return { error };
  await db.insert(stream).values({ ownerId: viewer.id, slug, title: title.slice(0, 80), theme: PRESETS.day }).onConflictDoNothing();
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}

export async function updateStream(_: Result, f: FormData): Promise<Result> {
  const s = await myStream();
  const slug = str(f, "slug").toLowerCase();
  const v = str(f, "visibility") as (typeof visibilityEnum.enumValues)[number];
  if (!visibilityEnum.enumValues.includes(v)) return { error: "Pick who can read your stream" };
  if (slug !== s.slug) {
    const error = await slugError(slug, s.id);
    if (error) return { error };
  }
  await db.transaction(async (tx) => {
    if (slug !== s.slug) {
      await tx.delete(slugRedirect).where(eq(slugRedirect.slug, slug));
      await tx.insert(slugRedirect).values({ slug: s.slug, streamId: s.id }).onConflictDoNothing();
    }
    await tx
      .update(stream)
      .set({ slug, visibility: v, cssVersion: v === s.visibility ? s.cssVersion : s.cssVersion + 1, title: str(f, "title").slice(0, 80) || s.title, about: str(f, "about").slice(0, 600) })
      .where(eq(stream.id, s.id));
  });
  refresh();
  return { ok: "Settings saved" };
}

function parseDrop(f: FormData) {
  const body = str(f, "body");
  if (!body) return { error: "Write something first" };
  if (body.length > 10_000) return { error: "Drops can be up to 10,000 characters" };
  if (/!\[\s*\]\(/.test(body)) return { error: "Describe each image: ![what it shows](link)" };
  const tags = [
    ...new Set(
      str(f, "tags")
        .split(/[\s,]+/)
        .map((t) => t.replace(/^#/, "").toLowerCase())
        .filter((t) => /^[a-z0-9-]{1,32}$/.test(t)),
    ),
  ].slice(0, 10);
  return { body, tags };
}

export async function postDrop(_: Result, f: FormData): Promise<Result> {
  const s = await myStream();
  const d = parseDrop(f);
  if ("error" in d) return { error: d.error };
  await db.insert(drop).values({ streamId: s.id, ...d });
  refresh();
  return { ok: "Posted" };
}

export async function editDrop(_: Result, f: FormData): Promise<Result> {
  const s = await myStream();
  const id = str(f, "id");
  const d = parseDrop(f);
  if ("error" in d) return { error: d.error };
  if (!isUuid(id)) return { error: "Drop not found" };
  await db
    .update(drop)
    .set({ ...d, editedAt: new Date() })
    .where(and(eq(drop.id, id), eq(drop.streamId, s.id)));
  refresh();
  return { ok: "Saved" };
}

export async function deleteDrop(id: string) {
  const s = await myStream();
  if (isUuid(id)) await db.delete(drop).where(and(eq(drop.id, id), eq(drop.streamId, s.id)));
  refresh();
}

export async function saveTheme(_: Result, f: FormData): Promise<Result> {
  const s = await myStream();
  const theme = parseTokens({
    bg: str(f, "bg"),
    fg: str(f, "fg"),
    muted: str(f, "muted"),
    accent: str(f, "accent"),
    surface: str(f, "surface"),
    font: str(f, "font"),
    width: Number(str(f, "width")),
    radius: Number(str(f, "radius")),
    layout: str(f, "layout"),
    backdrop: str(f, "backdrop"),
  });
  const raw = String(f.get("css") ?? "");
  const css = sanitizeCss(raw, streamScope(s.id));
  if (!css.ok) return { error: css.error };
  await db
    .update(stream)
    .set({ theme, cssRaw: raw, cssCompiled: css.css, cssVersion: s.cssVersion + 1 })
    .where(eq(stream.id, s.id));
  refresh();
  return { ok: "Theme saved" };
}

async function streamById(id: string) {
  if (!isUuid(id)) return null;
  const [s] = await db.select().from(stream).where(eq(stream.id, id)).limit(1);
  return s ?? null;
}

export async function followStream(streamId: string) {
  const viewer = await me();
  const s = await streamById(streamId);
  if (!s) return;
  const status = followRequestStatus(s.visibility, await relationOf(s, viewer.id));
  if (status) await db.insert(follow).values({ streamId: s.id, userId: viewer.id, status }).onConflictDoNothing();
  refresh();
}

export async function unfollowStream(streamId: string) {
  const viewer = await me();
  if (isUuid(streamId)) await db.delete(follow).where(and(eq(follow.streamId, streamId), eq(follow.userId, viewer.id)));
  refresh();
}

export async function approveFollower(userId: string) {
  const s = await myStream();
  await db
    .update(follow)
    .set({ status: "approved" })
    .where(and(eq(follow.streamId, s.id), eq(follow.userId, userId)));
  refresh();
}

export async function removeFollower(userId: string) {
  const s = await myStream();
  await db.delete(follow).where(and(eq(follow.streamId, s.id), eq(follow.userId, userId)));
  refresh();
}

export async function blockUser(userId: string) {
  const s = await myStream();
  if (userId === s.ownerId) return;
  await db.transaction(async (tx) => {
    await tx.delete(follow).where(and(eq(follow.streamId, s.id), eq(follow.userId, userId)));
    await tx.insert(block).values({ streamId: s.id, userId }).onConflictDoNothing();
  });
  refresh();
}

export async function unblockUser(userId: string) {
  const s = await myStream();
  await db.delete(block).where(and(eq(block.streamId, s.id), eq(block.userId, userId)));
  refresh();
}

export async function newFeedToken(streamId: string): Promise<{ url?: string; error?: string }> {
  const viewer = await me();
  const s = await streamById(streamId);
  if (!s) return { error: "Stream not found" };
  if (s.visibility !== "followers") return { error: "Only followers-only streams have private feeds" };
  const token = randomBytes(32).toString("base64url");
  const updated = await db
    .update(follow)
    .set({ feedTokenHash: hashToken(token) })
    .where(and(eq(follow.streamId, s.id), eq(follow.userId, viewer.id), eq(follow.status, "approved")))
    .returning({ s: follow.streamId });
  if (!updated.length) return { error: "Only approved followers get a private feed" };
  return { url: `/${s.slug}/rss.xml?token=${token}` };
}
