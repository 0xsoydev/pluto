import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { approveFollower, blockUser, removeFollower, unblockUser } from "@/app/actions";
import { db } from "@/db";
import { block, follow, user } from "@/db/schema";
import { getMyStream } from "@/lib/data";

export const metadata: Metadata = { title: "Followers" };

const action = "rounded-full border border-line px-3 py-1 text-sm hover:bg-raised";

function Person({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3">
      <span className="font-medium">{name}</span>
      <span className="flex gap-2">{children}</span>
    </li>
  );
}

export default async function FollowersPage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  const [follows, blocked] = await Promise.all([
    db
      .select({ id: user.id, name: user.name, status: follow.status })
      .from(follow)
      .innerJoin(user, eq(user.id, follow.userId))
      .where(eq(follow.streamId, s.id))
      .orderBy(asc(follow.createdAt)),
    db.select({ id: user.id, name: user.name }).from(block).innerJoin(user, eq(user.id, block.userId)).where(eq(block.streamId, s.id)),
  ]);
  const pending = follows.filter((f) => f.status === "pending");
  const approved = follows.filter((f) => f.status === "approved");

  return (
    <div className="flex flex-col gap-12">
      <section>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Requests</h1>
        {pending.length === 0 ? (
          <p className="mt-3 text-soft">No one is waiting. Requests appear here when your stream is set to Followers.</p>
        ) : (
          <ul className="mt-4">
            {pending.map((p) => (
              <Person key={p.id} name={p.name}>
                <form action={approveFollower.bind(null, p.id)}>
                  <button className={`${action} bg-accent text-page`}>Approve</button>
                </form>
                <form action={removeFollower.bind(null, p.id)}>
                  <button className={action}>Decline</button>
                </form>
                <form action={blockUser.bind(null, p.id)}>
                  <button className={action}>Block</button>
                </form>
              </Person>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Followers</h2>
        {approved.length === 0 ? (
          <p className="mt-3 text-soft">Nobody follows your stream yet.</p>
        ) : (
          <ul className="mt-4">
            {approved.map((p) => (
              <Person key={p.id} name={p.name}>
                <form action={removeFollower.bind(null, p.id)}>
                  <button className={action}>Remove</button>
                </form>
                <form action={blockUser.bind(null, p.id)}>
                  <button className={action}>Block</button>
                </form>
              </Person>
            ))}
          </ul>
        )}
        <p className="hint mt-4">Removing or blocking someone also switches off their private RSS link.</p>
      </section>

      {blocked.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">Blocked</h2>
          <ul className="mt-4">
            {blocked.map((p) => (
              <Person key={p.id} name={p.name}>
                <form action={unblockUser.bind(null, p.id)}>
                  <button className={action}>Unblock</button>
                </form>
              </Person>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
