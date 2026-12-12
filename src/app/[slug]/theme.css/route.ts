import { hasPublicFeed } from "@/lib/access";
import { viewStream } from "@/lib/data";
import { parseTokens, tokensCss } from "@/lib/theme";

export async function GET(_: Request, ctx: RouteContext<"/[slug]/theme.css">) {
  const v = await viewStream((await ctx.params).slug);
  if (!v?.visible) return new Response("/* not found */", { status: 404, headers: { "Content-Type": "text/css" } });
  const s = v.stream;
  return new Response(`@layer theme,base,components,utilities,user;${tokensCss(parseTokens(s.theme), s.id)}${s.cssCompiled}`, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": hasPublicFeed(s.visibility) ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
