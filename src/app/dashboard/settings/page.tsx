import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { updateStream } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TabsField } from "@/components/tabs-field";
import { getMyStream } from "@/lib/data";
import { AddPasskey } from "./add-passkey";

export const metadata: Metadata = { title: "Settings" };

const VISIBILITY = [
  { value: "public", label: "Public" },
  { value: "unlisted", label: "Unlisted" },
  { value: "followers", label: "Followers" },
  { value: "private", label: "Only me" },
] as const;

export default async function SettingsPage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  return (
    <div className="flex flex-col gap-16">
      <section>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Stream settings</h1>
        <ActionForm action={updateStream} className="mt-8 flex max-w-lg flex-col gap-6">
          <div>
            <label className="label" htmlFor="title">
              Title
            </label>
            <input id="title" name="title" maxLength={80} defaultValue={s.title} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="about">
              About
            </label>
            <textarea id="about" name="about" maxLength={600} rows={3} defaultValue={s.about} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="slug">
              Address
            </label>
            <input id="slug" name="slug" required defaultValue={s.slug} className="field" autoComplete="off" />
            <p className="hint">Old addresses keep redirecting here, and nobody else can take them.</p>
          </div>
          <fieldset>
            <legend className="label">Who can read it</legend>
            <TabsField name="visibility" label="Who can read it" options={VISIBILITY} defaultValue={s.visibility} />
            <dl className="hint mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <dt className="font-semibold">Public</dt>
              <dd>Anyone, search engines and RSS readers.</dd>
              <dt className="font-semibold">Unlisted</dt>
              <dd>Anyone with the address. Hidden from search engines.</dd>
              <dt className="font-semibold">Followers</dt>
              <dd>Only people you approve. They get their own private RSS link you can revoke.</dd>
              <dt className="font-semibold">Only me</dt>
              <dd>Nobody else, not even approved followers.</dd>
            </dl>
            <p className="hint">People who already follow you keep access when you switch to Followers. Remove anyone on the Followers page.</p>
          </fieldset>
          <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-accent text-page">
            Save settings
          </GlassButton>
        </ActionForm>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Sign-in</h2>
        <p className="mt-2 text-soft">Add a passkey on another device so you can always get back in.</p>
        <div className="mt-4">
          <AddPasskey />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Your data</h2>
        <p className="mt-2 text-soft">Download every drop. Your stream also has a feed at /{s.slug}/feed.json when it&apos;s public or unlisted.</p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <form action="/api/export" method="get">
            <GlassButton type="submit" size="md">
              Download JSON
            </GlassButton>
          </form>
          <form action="/api/export" method="get">
            <input type="hidden" name="format" value="md" />
            <GlassButton type="submit" size="md">
              Download Markdown
            </GlassButton>
          </form>
        </div>
      </section>
    </div>
  );
}
