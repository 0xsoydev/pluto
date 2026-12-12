import type { Metadata } from "next";
import Link from "next/link";
import { createStream, deleteDrop, editDrop, postDrop } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { ConfirmButton } from "@/components/confirm-button";
import { DropBody } from "@/components/drop-body";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { MotionList } from "@/components/motion-list";
import type { Drop } from "@/db/schema";
import { fmt, getMyStream, getViewer, listDrops } from "@/lib/data";

export const metadata: Metadata = { title: "Write" };

function DropFields({ d }: { d?: Drop }) {
  return (
    <>
      {d && <input type="hidden" name="id" value={d.id} />}
      <label className="sr-only" htmlFor={d ? `body-${d.id}` : "body"}>
        Drop
      </label>
      <textarea
        id={d ? `body-${d.id}` : "body"}
        name="body"
        required
        maxLength={10000}
        rows={d ? 6 : 5}
        defaultValue={d?.body}
        placeholder="What's on your mind? Markdown works."
        className="field resize-y font-serif text-lg leading-relaxed"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor={d ? `tags-${d.id}` : "tags"}>
          Tags
        </label>
        <input
          id={d ? `tags-${d.id}` : "tags"}
          name="tags"
          defaultValue={d?.tags.join(" ")}
          placeholder="tags, separated by spaces"
          className="field max-w-xs flex-1 text-sm"
        />
        <GlassButton type="submit" size="md" material="tinted" className="ml-auto bg-accent text-page">
          {d ? "Save drop" : "Post"}
        </GlassButton>
      </div>
    </>
  );
}

export default async function WritePage() {
  const s = await getMyStream();
  if (!s) {
    const viewer = await getViewer();
    return (
      <section className="max-w-md">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Name your stream</h1>
        <p className="mt-2 text-soft">Pick the address people will visit. You can change it later and old links will still work.</p>
        <ActionForm action={createStream} className="mt-8 flex flex-col gap-5">
          <div>
            <label className="label" htmlFor="slug">
              Address
            </label>
            <div className="flex items-center gap-2">
              <span className="text-soft">pluto/</span>
              <input id="slug" name="slug" required pattern="[a-z0-9][a-z0-9\-]{1,30}[a-z0-9]" className="field" autoComplete="off" />
            </div>
            <p className="hint">3–32 lowercase letters, numbers or dashes.</p>
          </div>
          <div>
            <label className="label" htmlFor="title">
              Title
            </label>
            <input id="title" name="title" maxLength={80} defaultValue={viewer?.name} className="field" />
          </div>
          <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-accent text-page">
            Create stream
          </GlassButton>
        </ActionForm>
      </section>
    );
  }

  const { drops } = await listDrops(s.id, { limit: 50 });
  return (
    <>
      <h1 className="sr-only">Write</h1>
      <ActionForm action={postDrop} resetOnOk>
        <DropFields />
      </ActionForm>

      <h2 className="mt-14 mb-4 text-sm font-semibold text-soft">Your latest drops</h2>
      {drops.length === 0 && <p className="text-soft">Nothing here yet. Your first drop will show up on {`/${s.slug}`}.</p>}
      <MotionList
        className="flex flex-col gap-8"
        items={drops.map((d) => ({
          key: d.id,
          node: (
            <article className="border-b border-line pb-8">
              <DropBody body={d.body} />
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-soft">
                <Link href={`/${s.slug}/d/${d.id}`}>{fmt.format(d.createdAt)} UTC</Link>
                {d.tags.length > 0 && <span>{d.tags.map((t) => `#${t}`).join(" ")}</span>}
                <form action={deleteDrop.bind(null, d.id)}>
                  <ConfirmButton message="Delete this drop? This can't be undone." className="text-red-800 underline dark:text-red-300">
                    Delete
                  </ConfirmButton>
                </form>
                <details className="w-full [&[open]>summary]:mb-3">
                  <summary className="cursor-pointer">Edit</summary>
                  <ActionForm action={editDrop}>
                    <DropFields d={d} />
                  </ActionForm>
                </details>
              </div>
            </article>
          ),
        }))}
      />
    </>
  );
}
