import { followStream, unfollowStream } from "@/app/actions";
import { GlassLink } from "@/components/glass-link";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import type { Stream } from "@/db/schema";
import { followRequestStatus, hasPublicFeed, type Relation } from "@/lib/access";
import { parseTokens } from "@/lib/theme";

export function StreamShell({ s, relation, signedIn, children }: { s: Stream; relation: Relation; signedIn: boolean; children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href={`/${s.slug}/theme.css?v=${s.cssVersion}`} precedence="default" />
      <main className="stream" data-stream={s.id} data-layout={parseTokens(s.theme).layout}>
        <div className="wrap">{children}</div>
      </main>
      <StreamBar s={s} relation={relation} signedIn={signedIn} />
    </>
  );
}

export function StreamBar({ s, relation, signedIn }: { s: Stream; relation: Relation; signedIn: boolean }) {
  const canRequest = followRequestStatus(s.visibility, relation);
  return (
    <nav aria-label="pluto" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 font-sans">
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5">
        <GlassLink href="/" size="md">pluto</GlassLink>
        {relation === "owner" && (
          <>
            <GlassLink href="/dashboard" size="md">Write</GlassLink>
            <GlassLink href="/dashboard/theme" size="md">Edit theme</GlassLink>
          </>
        )}
        {canRequest && signedIn && (
          <form action={followStream.bind(null, s.id)}>
            <GlassButton type="submit" size="md" material="tinted" className="bg-accent text-page">
              {canRequest === "pending" ? "Request to follow" : "Follow"}
            </GlassButton>
          </form>
        )}
        {canRequest && !signedIn && (
          <GlassLink href={`/sign-in?next=/${s.slug}`} size="md" material="tinted" className="bg-accent text-page">Sign in to follow</GlassLink>
        )}
        {(relation === "pending" || relation === "approved") && (
          <form action={unfollowStream.bind(null, s.id)}>
            <GlassButton type="submit" size="md">
              {relation === "pending" ? "Cancel request" : "Unfollow"}
            </GlassButton>
          </form>
        )}
        {hasPublicFeed(s.visibility) && (
          <GlassLink href={`/${s.slug}/rss.xml`} size="md">RSS</GlassLink>
        )}
      </div>
    </nav>
  );
}
