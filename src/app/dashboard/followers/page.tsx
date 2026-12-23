import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { approveFollower, unblockUser } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { PersonMenu } from "@/components/person-menu";
import { db } from "@/db";
import { block, follow, user } from "@/db/schema";
import { getMyStream } from "@/lib/data";

export const metadata: Metadata = { title: "Followers" };

function Person({ name, image, children }: { name: string; image: string | null; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <Avatar name={name} image={image} />
      <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
      <span className="flex items-center gap-2">{children}</span>
    </li>
  );
}

export default async function FollowersPage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  const [follows, blocked] = await Promise.all([
    db
      .select({ id: user.id, name: user.name, image: user.image, status: follow.status })
      .from(follow)
      .innerJoin(user, eq(user.id, follow.userId))
      .where(eq(follow.streamId, s.id))
      .orderBy(asc(follow.createdAt)),
    db.select({ id: user.id, name: user.name, image: user.image }).from(block).innerJoin(user, eq(user.id, block.userId)).where(eq(block.streamId, s.id)),
  ]);
  const pending = follows.filter((f) => f.status === "pending");
  const approved = follows.filter((f) => f.status === "approved");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <section className="panel">
        <h1 className="display text-3xl">Requests</h1>
        {pending.length === 0 ? (
          <p className="mt-3 text-soft">No one is waiting. Requests appear here when your stream is set to Followers.</p>
        ) : (
          <ul className="mt-4">
            {pending.map((p) => (
              <Person key={p.id} name={p.name} image={p.image}>
                <form action={approveFollower.bind(null, p.id)}>
                  <GlassButton type="submit" material="tinted" className="bg-primary text-on-primary">
                    Approve
                  </GlassButton>
                </form>
                <PersonMenu id={p.id} name={p.name} pending />
              </Person>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold">Followers</h2>
        {approved.length === 0 ? (
          <p className="mt-3 text-soft">Nobody follows your stream yet.</p>
        ) : (
          <>
            <ul className="mt-3">
              {approved.map((p) => (
                <Person key={p.id} name={p.name} image={p.image}>
                  <PersonMenu id={p.id} name={p.name} pending={false} />
                </Person>
              ))}
            </ul>
            <p className="hint mt-3">Removing or blocking someone also switches off their private RSS link.</p>
          </>
        )}
      </section>

      {blocked.length > 0 && (
        <section className="panel">
          <h2 className="text-xl font-semibold">Blocked</h2>
          <ul className="mt-3">
            {blocked.map((p) => (
              <Person key={p.id} name={p.name} image={p.image}>
                <form action={unblockUser.bind(null, p.id)}>
                  <GlassButton type="submit" material="tinted" className="bg-raised text-text">
                    Unblock
                  </GlassButton>
                </form>
              </Person>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
