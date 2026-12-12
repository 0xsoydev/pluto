import type { NextRequest } from "next/server";
import { jsonFeed } from "@/lib/feed";

export async function GET(req: NextRequest, ctx: RouteContext<"/[slug]/feed.json">) {
  return jsonFeed(req, (await ctx.params).slug);
}
