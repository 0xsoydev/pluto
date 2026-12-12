import "server-only";
import { createHash } from "node:crypto";
import { and, arrayContains, desc, eq, lt, or, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { block, drop, follow, slugRedirect, stream, type Stream } from "@/db/schema";
import { canView, type Relation } from "./access";
import { auth } from "./auth";

const PAGE = 30;
export const fmt = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID.test(s);

export const getViewer = cache(async () => {
  const s = await auth.api.getSession({ headers: await headers() });
  return s?.user ?? null;
});

export async function findStream(slug: string) {
  const s = slug.toLowerCase();
  const [hit] = await db.select().from(stream).where(eq(stream.slug, s)).limit(1);
  if (hit) return { stream: hit, moved: false };
  const [old] = await db
    .select({ stream })
    .from(slugRedirect)
    .innerJoin(stream, eq(stream.id, slugRedirect.streamId))
    .where(eq(slugRedirect.slug, s))
    .limit(1);
  return old ? { stream: old.stream, moved: true } : null;
}

export async function relationOf(s: Stream, userId: string | null | undefined): Promise<Relation> {
  if (!userId) return "none";
  if (s.ownerId === userId) return "owner";
  const [[f], [b]] = await Promise.all([
    db.select({ status: follow.status }).from(follow).where(and(eq(follow.streamId, s.id), eq(follow.userId, userId))).limit(1),
    db.select({ u: block.userId }).from(block).where(and(eq(block.streamId, s.id), eq(block.userId, userId))).limit(1),
  ]);
  return b ? "blocked" : (f?.status ?? "none");
}

export const getMyStream = cache(async () => {
  const viewer = await getViewer();
  if (!viewer) return null;
  const [s] = await db.select().from(stream).where(eq(stream.ownerId, viewer.id)).limit(1);
  return s ?? null;
});

export const viewStream = cache(async (slug: string) => {
  const found = await findStream(slug);
  if (!found) return null;
  const viewer = await getViewer();
  const relation = await relationOf(found.stream, viewer?.id);
  return { ...found, viewer, relation, visible: canView(found.stream.visibility, relation) };
});

export async function streamForToken(slug: string, token: string) {
  const found = await findStream(slug);
  if (!found) return null;
  const [f] = await db
    .select({ status: follow.status })
    .from(follow)
    .where(and(eq(follow.feedTokenHash, hashToken(token)), eq(follow.streamId, found.stream.id)))
    .limit(1);
  return f && canView(found.stream.visibility, f.status) ? found.stream : null;
}

export type Cursor = { at: Date; id: string };
const encodeCursor = (d: { createdAt: Date; id: string }) => `${d.createdAt.toISOString()}_${d.id}`;
export function decodeCursor(c: string | null | undefined): Cursor | null {
  const [at, id] = c?.split("_") ?? [];
  const date = new Date(at ?? "");
  return id && isUuid(id) && !Number.isNaN(date.getTime()) ? { at: date, id } : null;
}

export async function listDrops(streamId: string, opts: { before?: Cursor | null; tag?: string | null; limit?: number } = {}) {
  const { before, tag, limit = PAGE } = opts;
  const rows = await db
    .select()
    .from(drop)
    .where(
      and(
        eq(drop.streamId, streamId),
        tag ? arrayContains(drop.tags, [tag]) : undefined,
        before ? or(lt(drop.createdAt, before.at), and(eq(drop.createdAt, before.at), lt(drop.id, before.id))) : undefined,
      ),
    )
    .orderBy(desc(drop.createdAt), desc(drop.id))
    .limit(limit + 1);
  return { drops: rows.slice(0, limit), next: rows.length > limit ? encodeCursor(rows[limit - 1]) : null };
}

export async function streamTags(streamId: string) {
  const rows = await db
    .selectDistinct({ tag: sql<string>`unnest(${drop.tags})` })
    .from(drop)
    .where(eq(drop.streamId, streamId));
  return rows.map((r) => r.tag).sort();
}
