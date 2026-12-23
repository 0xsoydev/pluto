"use client";

import { useRef, useState } from "react";
import { editDrop, postDrop } from "@/app/actions";
import { Icon, type IconName } from "@/components/icon";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass/glass-button-group";

const FORMATS: { icon: IconName; label: string; before: string; after?: string }[] = [
  { icon: "bold", label: "Bold", before: "**", after: "**" },
  { icon: "italic", label: "Italic", before: "_", after: "_" },
  { icon: "link", label: "Link", before: "[", after: "](https://)" },
  { icon: "heading", label: "Heading", before: "\n# " },
  { icon: "list", label: "List", before: "\n- " },
  { icon: "quote", label: "Quote", before: "\n> " },
  { icon: "code", label: "Code", before: "`", after: "`" },
];

export function Composer({ drop, onDone }: { drop?: { id: string; body: string; tags: string[] }; onDone?: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string | null>(null);
  const id = drop?.id ?? "new";

  const format = ({ before, after = "" }: (typeof FORMATS)[number]) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const lead = a === 0 ? before.replace(/^\n/, "") : before;
    el.setRangeText(lead + value.slice(a, b) + after, a, b, "end");
    el.focus();
    el.setSelectionRange(a + lead.length, b + lead.length);
  };

  const send = async () => {
    const r = await (drop ? editDrop : postDrop)(undefined, new FormData(form.current!));
    setError(r?.error ?? null);
    if (r?.error) throw new Error(r.error);
    form.current?.reset();
    onDone?.();
  };
  const press = () => form.current?.querySelector<HTMLButtonElement>("[data-send]")?.click();

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault();
        press();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) press();
      }}
    >
      {drop && <input type="hidden" name="id" value={drop.id} />}
      <label className="sr-only" htmlFor={`body-${id}`}>
        Drop
      </label>
      <textarea
        ref={area}
        id={`body-${id}`}
        name="body"
        maxLength={10000}
        rows={drop ? 6 : 4}
        defaultValue={drop?.body}
        placeholder="What's on your mind? Markdown works."
        className="field-sizing-content max-h-[60dvh] min-h-28 w-full resize-none bg-transparent text-xl leading-relaxed outline-none placeholder:text-soft"
      />
      <label className="sr-only" htmlFor={`tags-${id}`}>
        Tags
      </label>
      <input id={`tags-${id}`} name="tags" defaultValue={drop?.tags.join(" ")} placeholder="Add tags, separated by spaces" className="field mt-3" />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <GlassButtonGroup aria-label="Formatting" className="bg-raised text-text">
          {FORMATS.map((f) => (
            <GlassButtonGroupItem key={f.icon} aria-label={f.label} title={f.label} className="!px-0" onClick={() => format(f)}>
              <Icon name={f.icon} />
            </GlassButtonGroupItem>
          ))}
        </GlassButtonGroup>
        {drop ? (
          <div className="flex gap-2.5">
            <GlassButton material="tinted" className="bg-raised text-text" onClick={onDone}>
              Cancel
            </GlassButton>
            <GlassButton data-send="" material="tinted" className="bg-primary text-on-primary" onClick={() => send().catch(() => {})}>
              Save drop
            </GlassButton>
          </div>
        ) : (
          <GlassActionButton
            data-send=""
            material="tinted"
            className="ml-auto bg-primary text-on-primary"
            pendingLabel="Posting"
            successLabel="Posted"
            resetAfter={1600}
            icon={<Icon name="up" />}
            onAction={send}
          >
            Post
          </GlassActionButton>
        )}
      </div>
    </form>
  );
}
