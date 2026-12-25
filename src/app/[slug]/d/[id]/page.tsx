import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { DropBody } from "@/components/drop-body";
import { StreamShell } from "@/components/stream-shell";
import { db } from "@/db";
import { drop } from "@/db/schema";
import { fmt, isUuid, viewStream } from "@/lib/data";

const load = cache(async (slug: string, id: string) => {
  const v = await viewStream(slug);
  if (!v?.visible || !isUuid(id)) return null;
  const [d] = await db
    .select()
    .from(drop)
    .where(and(eq(drop.id, id), eq(drop.streamId, v.stream.id)))
    .limit(1);
  return d ? { ...v, drop: d } : null;
});

export async function generateMetadata({ params }: PageProps<"/[slug]/d/[id]">): Promise<Metadata> {
  const { slug, id } = await params;
  const v = await load(slug, id);
  if (!v) return { title: "Not found" };
  return {
    title: `${v.drop.body.replace(/\\([!-/:-@[-`{-~\n])/g, "$1").replace(/[#*_>`[\]()!]/g, "").slice(0, 60).trim()} | ${v.stream.title}`,
    robots: v.stream.visibility === "public" ? undefined : { index: false, follow: false },
  };
}

export default async function DropPage({ params }: PageProps<"/[slug]/d/[id]">) {
  const { slug, id } = await params;
  const v = await load(slug, id);
  if (!v) notFound();
  if (v.moved) permanentRedirect(`/${v.stream.slug}/d/${id}`);
  const d = v.drop;
  return (
    <StreamShell s={v.stream} relation={v.relation} signedIn={!!v.viewer}>
      <p className="meta">
        <Link href={`/${v.stream.slug}`}>{v.stream.title}</Link>
      </p>
      <article className="drop mt-10">
        <DropBody body={d.body} />
        <p className="meta">
          <time dateTime={d.createdAt.toISOString()}>{fmt.format(d.createdAt)} UTC</time>
          {d.editedAt && <span>edited</span>}
        </p>
      </article>
    </StreamShell>
  );
}
