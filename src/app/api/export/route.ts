import { asc, eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/db";
import { drop, stream } from "@/db/schema";
import { getViewer } from "@/lib/data";

export async function GET(req: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return new Response("Sign in first", { status: 401 });
  const [s] = await db.select().from(stream).where(eq(stream.ownerId, viewer.id)).limit(1);
  if (!s) return new Response("No stream yet", { status: 404 });
  const drops = await db.select().from(drop).where(eq(drop.streamId, s.id)).orderBy(asc(drop.createdAt));
  const md = req.nextUrl.searchParams.get("format") === "md";
  const body = md
    ? drops.map((d) => `---\ndate: ${d.createdAt.toISOString()}\ntags: [${d.tags.join(", ")}]\n---\n\n${d.body}\n`).join("\n")
    : JSON.stringify(
        { stream: { slug: s.slug, title: s.title, about: s.about, theme: s.theme, css: s.cssRaw }, drops: drops.map((d) => ({ id: d.id, body: d.body, tags: d.tags, createdAt: d.createdAt, editedAt: d.editedAt })) },
        null,
        2,
      );
  return new Response(body, {
    headers: {
      "Content-Type": md ? "text/markdown; charset=utf-8" : "application/json",
      "Content-Disposition": `attachment; filename="${s.slug}.${md ? "md" : "json"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
