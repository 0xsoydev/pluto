import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { DropBody } from "@/components/drop-body";
import { StreamBar, StreamShell } from "@/components/stream-shell";
import { hasPublicFeed } from "@/lib/access";
import { decodeCursor, fmt, listDrops, streamTags, viewStream } from "@/lib/data";

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const v = await viewStream((await params).slug);
  if (!v || (!v.visible && v.stream.visibility !== "followers")) return { title: "Not found" };
  const s = v.stream;
  return {
    title: s.title,
    description: v.visible ? s.about || undefined : undefined,
    robots: s.visibility === "public" ? undefined : { index: false, follow: false },
    alternates: hasPublicFeed(s.visibility)
      ? { types: { "application/rss+xml": `/${s.slug}/rss.xml`, "application/feed+json": `/${s.slug}/feed.json` } }
      : undefined,
  };
}

export default async function StreamPage({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const v = await viewStream(slug);
  if (!v) notFound();
  const s = v.stream;
  if (!v.visible) {
    if (s.visibility !== "followers" || v.moved) notFound();
    return (
      <>
        <main className="grid min-h-dvh place-items-center px-5 pb-24">
          <div className="panel w-full max-w-lg">
            <h1 className="display text-4xl">{s.title}</h1>
            <p className="mt-4 text-soft">
              {v.relation === "pending"
                ? "Your request is waiting for the owner to approve it."
                : "Only followers the owner has approved can read this stream."}
            </p>
          </div>
        </main>
        <StreamBar s={s} relation={v.relation} signedIn={!!v.viewer} />
      </>
    );
  }
  if (v.moved) permanentRedirect(`/${s.slug}`);

  const tag = typeof sp.tag === "string" ? sp.tag : null;
  const before = decodeCursor(typeof sp.before === "string" ? sp.before : null);
  const [{ drops, next }, tags] = await Promise.all([listDrops(s.id, { before, tag }), streamTags(s.id)]);

  return (
    <StreamShell s={s} relation={v.relation} signedIn={!!v.viewer}>
      <header className="stream-head">
        <h1>
          <Link href={`/${s.slug}`}>{s.title}</Link>
        </h1>
        {s.about && <p>{s.about}</p>}
        {tags.length > 0 && (
          <nav className="tags" aria-label="Tags">
            {tags.map((t) => (
              <Link key={t} href={`/${s.slug}?tag=${encodeURIComponent(t)}`} aria-current={t === tag ? "page" : undefined}>
                #{t}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <section className="drops" aria-label="Drops">
        {drops.length === 0 && <p className="empty">{tag ? `Nothing tagged #${tag} yet.` : "No drops yet."}</p>}
        {drops.map((d) => (
          <article key={d.id} id={d.id} className="drop">
            <DropBody body={d.body} />
            <p className="meta">
              <Link href={`/${s.slug}/d/${d.id}`}>
                <time dateTime={d.createdAt.toISOString()}>{fmt.format(d.createdAt)} UTC</time>
              </Link>
              {d.tags.map((t) => (
                <Link key={t} href={`/${s.slug}?tag=${encodeURIComponent(t)}`}>
                  #{t}
                </Link>
              ))}
            </p>
          </article>
        ))}
      </section>
      {next && (
        <Link className="more" href={`/${s.slug}?${new URLSearchParams({ before: next, ...(tag ? { tag } : {}) })}`}>
          Older drops
        </Link>
      )}
    </StreamShell>
  );
}
