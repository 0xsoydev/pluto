import type { Metadata } from "next";
import { createStream } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Composer } from "@/components/composer";
import { DropBody } from "@/components/drop-body";
import { DropItem } from "@/components/drop-item";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { MotionList } from "@/components/motion-list";
import { fmt, getMyStream, getViewer, listDrops } from "@/lib/data";

export const metadata: Metadata = { title: "Write" };

const suggestSlug = (username?: string | null) =>
  (username ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);

export default async function WritePage() {
  const s = await getMyStream();
  if (!s) {
    const viewer = await getViewer();
    return (
      <section className="panel mx-auto max-w-lg">
        <h1 className="display text-3xl">Name your stream</h1>
        <p className="mt-3 text-soft">Pick the address people will visit. You can change it later and old links will still work.</p>
        <ActionForm action={createStream} className="mt-7 flex flex-col gap-5">
          <div>
            <label className="label" htmlFor="slug">
              Address
            </label>
            <input id="slug" name="slug" required minLength={3} maxLength={32} defaultValue={suggestSlug(viewer?.username)} className="field" autoComplete="off" autoCapitalize="none" spellCheck={false} />
            <p className="hint">3 to 32 lowercase letters, numbers or dashes.</p>
          </div>
          <div>
            <label className="label" htmlFor="title">
              Title
            </label>
            <input id="title" name="title" maxLength={80} defaultValue={viewer?.name} className="field" />
          </div>
          <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-primary text-on-primary">
            Create stream
          </GlassButton>
        </ActionForm>
      </section>
    );
  }

  const { drops } = await listDrops(s.id, { limit: 50 });
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">Write</h1>
      <section className="panel" aria-label="New drop">
        <Composer />
      </section>
      {drops.length === 0 && <p className="panel mt-4 text-soft">No drops yet. Your first one will show up at /{s.slug}.</p>}
      <MotionList
        className="mt-4 flex flex-col gap-4"
        items={drops.map((d) => ({
          key: d.id,
          node: (
            <DropItem drop={{ id: d.id, body: d.body, tags: d.tags }} href={`/${s.slug}/d/${d.id}`} date={`${fmt.format(d.createdAt)} UTC`}>
              <DropBody body={d.body} />
            </DropItem>
          ),
        }))}
      />
    </div>
  );
}
