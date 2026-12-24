import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { updateStream } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GlassLink } from "@/components/glass-link";
import { Icon } from "@/components/icon";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { VisibilityField } from "@/components/visibility-field";
import { getMyStream } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <section className="panel">
        <h1 className="display text-3xl">Stream settings</h1>
        <ActionForm action={updateStream} className="mt-7 flex flex-col gap-6">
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
            <input id="slug" name="slug" required defaultValue={s.slug} className="field" autoComplete="off" autoCapitalize="none" spellCheck={false} />
            <p className="hint">Old addresses keep redirecting here, and nobody else can take them.</p>
          </div>
          <fieldset>
            <legend className="label">Who can read it</legend>
            <VisibilityField defaultValue={s.visibility} />
          </fieldset>
          <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-primary text-on-primary">
            Save settings
          </GlassButton>
        </ActionForm>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold">Post from Telegram</h2>
        <p className="mt-2 text-soft">Message @plut0x_bot and your text lands on your stream. Edit the message and the drop updates too.</p>
        <GlassLink href="https://t.me/plut0x_bot" material="tinted" className="mt-5 bg-telegram text-white" icon={<Icon name="telegram" />} iconPosition="start">
          Open the bot
        </GlassLink>
      </section>

      <section className="panel">
        <h2 className="text-xl font-semibold">Your data</h2>
        <p className="mt-2 text-soft">Download every drop you&apos;ve written. If you ever lose your Telegram account, this is your copy.</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <form action="/api/export" method="get">
            <GlassButton type="submit" material="tinted" className="bg-raised text-text">
              Download JSON
            </GlassButton>
          </form>
          <form action="/api/export" method="get">
            <input type="hidden" name="format" value="md" />
            <GlassButton type="submit" material="tinted" className="bg-raised text-text">
              Download Markdown
            </GlassButton>
          </form>
        </div>
      </section>
    </div>
  );
}
