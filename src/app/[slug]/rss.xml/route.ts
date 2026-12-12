import type { NextRequest } from "next/server";
import { rss } from "@/lib/feed";

export async function GET(req: NextRequest, ctx: RouteContext<"/[slug]/rss.xml">) {
  return rss(req, (await ctx.params).slug);
}
