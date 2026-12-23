import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { unfollowStream } from "@/app/actions";
import { GlassLink } from "@/components/glass-link";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { DropBody } from "@/components/drop-body";
import { db } from "@/db";
import { drop, follow, stream } from "@/db/schema";
import { hasPublicFeed } from "@/lib/access";
import { fmt, getViewer } from "@/lib/data";
import { FeedLink } from "./feed-link";

export const metadata: Metadata = { title: "Following" };

export default async function FollowingPage() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const [streams, latest] = await Promise.all([
    db
      .select({ id: stream.id, slug: stream.slug, title: stream.title, visibility: stream.visibility, status: follow.status })
      .from(follow)
      .innerJoin(stream, eq(stream.id, follow.streamId))
      .where(and(eq(follow.userId, viewer.id), ne(stream.visibility, "private")))
      .orderBy(stream.title),
    db
      .select({ drop, slug: stream.slug, title: stream.title })
      .from(drop)
      .innerJoin(follow, and(eq(follow.streamId, drop.streamId), eq(follow.userId, viewer.id), eq(follow.status, "approved")))
      .innerJoin(stream, and(eq(stream.id, drop.streamId), ne(stream.visibility, "private")))
      .orderBy(desc(drop.createdAt))
      .limit(40),
  ]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <section className="panel">
        <h1 className="display text-3xl">Following</h1>
        {streams.length === 0 ? (
          <p className="mt-3 text-soft">You don&apos;t follow any streams yet. Open a stream and press Follow.</p>
        ) : (
          <ul className="mt-4">
            {streams.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <span>
                  <Link href={`/${s.slug}`} className="font-medium underline-offset-4 hover:underline">
                    {s.title}
                  </Link>
                  {s.status === "pending" && <span className="ml-2 text-sm text-soft">waiting for approval</span>}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {s.status === "approved" && s.visibility === "followers" && <FeedLink streamId={s.id} />}
                  {s.status === "approved" && hasPublicFeed(s.visibility) && (
                    <GlassLink href={`/${s.slug}/rss.xml`} material="tinted" className="bg-raised text-text">
                      RSS
                    </GlassLink>
                  )}
                  <form action={unfollowStream.bind(null, s.id)}>
                    <GlassButton type="submit" material="tinted" className="bg-raised text-text">
                      {s.status === "pending" ? "Cancel request" : "Unfollow"}
                    </GlassButton>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {latest.map(({ drop: d, slug, title }) => (
        <article key={d.id} className="panel">
          <p className="mb-3 flex flex-wrap gap-x-3 text-sm text-soft">
            <Link href={`/${slug}`} className="font-semibold text-text underline-offset-4 hover:underline">
              {title}
            </Link>
            <Link href={`/${slug}/d/${d.id}`} className="link">
              {fmt.format(d.createdAt)} UTC
            </Link>
          </p>
          <div className="text-[17px]">
            <DropBody body={d.body} />
          </div>
        </article>
      ))}
    </div>
  );
}
