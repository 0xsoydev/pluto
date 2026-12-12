import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { unfollowStream } from "@/app/actions";
import { DropBody } from "@/components/drop-body";
import { db } from "@/db";
import { drop, follow, stream } from "@/db/schema";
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
    <div className="flex flex-col gap-14">
      <section>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Following</h1>
        {streams.length === 0 ? (
          <p className="mt-3 text-soft">You don&apos;t follow any streams yet. Open a stream and press Follow.</p>
        ) : (
          <ul className="mt-4">
            {streams.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
                <span>
                  <Link href={`/${s.slug}`} className="font-medium underline-offset-2 hover:underline">
                    {s.title}
                  </Link>
                  {s.status === "pending" && <span className="ml-2 text-sm text-soft">waiting for approval</span>}
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {s.status === "approved" && s.visibility === "followers" && <FeedLink streamId={s.id} />}
                  {s.status === "approved" && (s.visibility === "public" || s.visibility === "unlisted") && (
                    <a href={`/${s.slug}/rss.xml`} className="rounded-full border border-line px-3 py-1 text-sm">
                      RSS
                    </a>
                  )}
                  <form action={unfollowStream.bind(null, s.id)}>
                    <button className="rounded-full border border-line px-3 py-1 text-sm">{s.status === "pending" ? "Cancel request" : "Unfollow"}</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {latest.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">Latest drops</h2>
          <ul className="mt-6 flex flex-col gap-10">
            {latest.map(({ drop: d, slug, title }) => (
              <li key={d.id}>
                <p className="mb-2 text-sm text-soft">
                  <Link href={`/${slug}`} className="font-semibold text-text">
                    {title}
                  </Link>{" "}
                  <Link href={`/${slug}/d/${d.id}`}>{fmt.format(d.createdAt)} UTC</Link>
                </p>
                <div className="font-serif">
                  <DropBody body={d.body} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
