import "server-only";
import type { NextRequest } from "next/server";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { hasPublicFeed } from "./access";
import { decodeCursor, findStream, listDrops, streamForToken } from "./data";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const md = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeSanitize).use(rehypeStringify);
const html = (body: string) => String(md.processSync(body));

async function load(req: NextRequest, slug: string) {
  const sp = req.nextUrl.searchParams;
  const token = sp.get("token");
  const s = token ? await streamForToken(slug, token) : (await findStream(slug))?.stream;
  if (!s || (!token && !hasPublicFeed(s.visibility))) return null;
  const page = await listDrops(s.id, { before: decodeCursor(sp.get("before")), limit: 50 });
  const origin = req.nextUrl.origin;
  const headers: Record<string, string> = token
    ? { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" }
    : {
        "Cache-Control": "public, no-cache",
        "Access-Control-Allow-Origin": "*",
        ...(s.visibility === "public" ? {} : { "X-Robots-Tag": "noindex" }),
      };
  return { s, ...page, origin, home: `${origin}/${s.slug}`, headers };
}

const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });

export async function rss(req: NextRequest, slug: string) {
  const f = await load(req, slug);
  if (!f) return notFound();
  const items = f.drops
    .map(
      (d) => `<item><guid isPermaLink="true">${f.home}/d/${d.id}</guid><link>${f.home}/d/${d.id}</link><pubDate>${d.createdAt.toUTCString()}</pubDate>${d.tags
        .map((t) => `<category>${esc(t)}</category>`)
        .join("")}<description>${esc(html(d.body))}</description></item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(f.s.title)}</title><link>${f.home}</link><description>${esc(f.s.about || f.s.title)}</description><atom:link href="${f.home}/rss.xml" rel="self" type="application/rss+xml"/>${
    f.drops[0] ? `<lastBuildDate>${f.drops[0].createdAt.toUTCString()}</lastBuildDate>` : ""
  }${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", ...f.headers } });
}

export async function jsonFeed(req: NextRequest, slug: string) {
  const f = await load(req, slug);
  if (!f) return notFound();
  const token = req.nextUrl.searchParams.get("token");
  const nextUrl = f.next
    ? `${f.home}/feed.json?${new URLSearchParams({ before: f.next, ...(token ? { token } : {}) })}`
    : undefined;
  const body = {
    version: "https://jsonfeed.org/version/1.1",
    title: f.s.title,
    home_page_url: f.home,
    description: f.s.about || undefined,
    next_url: nextUrl,
    items: f.drops.map((d) => ({
      id: d.id,
      url: `${f.home}/d/${d.id}`,
      content_text: d.body,
      content_html: html(d.body),
      date_published: d.createdAt.toISOString(),
      date_modified: d.editedAt?.toISOString(),
      tags: d.tags,
    })),
  };
  return Response.json(body, { headers: { "Content-Type": "application/feed+json; charset=utf-8", ...f.headers } });
}
