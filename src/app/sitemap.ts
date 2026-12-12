import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { stream } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const rows = await db.select({ slug: stream.slug }).from(stream).where(eq(stream.visibility, "public"));
  return [{ url: base }, ...rows.map((r) => ({ url: `${base}/${r.slug}` }))];
}
