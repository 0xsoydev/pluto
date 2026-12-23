"use client";

import { useEffect, useRef, useState } from "react";
import { saveTheme } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { TabsField } from "@/components/tabs-field";
import { FONTS, PRESETS, type ThemeTokens, varsCss } from "@/lib/theme";

const COLORS = [
  ["bg", "Background"],
  ["fg", "Text"],
  ["muted", "Quiet text"],
  ["accent", "Links"],
  ["surface", "Cards and code"],
] as const;

const FONT_LABELS: Record<keyof typeof FONTS, string> = {
  mona: "Mona Sans",
  literata: "Literata",
  mono: "IBM Plex Mono",
  georgia: "Georgia",
  system: "System font",
};

const CSS_HINT = `/* Applies only inside your stream. */
.drop {
  border-left: 2px solid var(--accent);
  padding-left: 1rem;
}`;

export function ThemeEditor({ tokens, css, slug, version }: { tokens: ThemeTokens; css: string; slug: string; version: number }) {
  const [t, setT] = useState(tokens);
  const [preset, setPreset] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const set = <K extends keyof ThemeTokens>(k: K, v: ThemeTokens[K]) => setT((p) => ({ ...p, [k]: v }));

  const paint = () => {
    const doc = frame.current?.contentDocument;
    const el = doc?.querySelector<HTMLElement>(".stream");
    if (!doc || !el) return;
    const style = doc.getElementById("preview") ?? doc.head.appendChild(Object.assign(doc.createElement("style"), { id: "preview" }));
    style.textContent = `.stream{${varsCss(t)}}`;
    el.dataset.layout = t.layout;
    el.dataset.backdrop = t.backdrop;
  };
  useEffect(paint);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <section className="panel">
        <h1 className="display text-3xl">Theme</h1>
        <ActionForm action={saveTheme} className="mt-6 flex flex-col gap-7">
          <fieldset>
            <legend className="label">Start from</legend>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PRESETS).map(([name, p]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setT(p);
                    setPreset((n) => n + 1);
                  }}
                  className="rounded-2xl px-4 py-3 text-left text-[15px] font-semibold capitalize transition-transform duration-200 active:scale-[0.97] motion-safe:hover:-translate-y-0.5"
                  style={{ background: p.bg, color: p.fg, fontFamily: FONTS[p.font], boxShadow: `inset 0 0 0 1px ${p.muted}55` }}
                >
                  {name}
                  <span aria-hidden className="mt-1.5 block h-1 w-8 rounded-full" style={{ background: p.accent }} />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="label">Backdrop</legend>
            <TabsField
              key={preset}
              name="backdrop"
              label="Backdrop"
              options={[
                { value: "none", label: "None" },
                { value: "day", label: "Pluto by day" },
                { value: "night", label: "By night" },
              ]}
              defaultValue={t.backdrop}
              onChange={(v) => set("backdrop", v)}
            />
          </fieldset>

          <fieldset>
            <legend className="label">Colours</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {COLORS.map(([k, label]) => (
                <label key={k} className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-full border border-line" style={{ background: t[k] }}>
                    <input type="color" name={k} value={t[k]} onChange={(e) => set(k, e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                  </span>
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <GlassSelect
            label="Font"
            name="font"
            value={t.font}
            onValueChange={(v) => v && set("font", v as ThemeTokens["font"])}
            options={Object.entries(FONT_LABELS).map(([value, label]) => ({ value, label }))}
            className="!w-full"
          />

          <RangeSlider label="Column width" name="width" min={420} max={1100} step={10} value={t.width} onChange={(v) => set("width", v)} color="#4a6bdc" />
          <RangeSlider label="Rounded corners" name="radius" min={0} max={32} value={t.radius} onChange={(v) => set("radius", v)} color="#4a6bdc" />

          <fieldset>
            <legend className="label">Layout</legend>
            <TabsField
              key={preset}
              name="layout"
              label="Layout"
              options={[
                { value: "list", label: "List" },
                { value: "cards", label: "Cards" },
              ]}
              defaultValue={t.layout}
              onChange={(v) => set("layout", v)}
            />
          </fieldset>

          <div>
            <label className="label" htmlFor="css">
              Your CSS
            </label>
            <textarea id="css" name="css" rows={9} spellCheck={false} defaultValue={css} placeholder={CSS_HINT} className="field font-mono !text-[13px] leading-relaxed" />
            <p className="hint">
              Save to see it in the preview. It only affects your stream: <code>:scope</code> is the whole page, and <code>url()</code>, outside fonts and imports are blocked to protect readers.
            </p>
          </div>

          <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-primary text-on-primary">
            Save theme
          </GlassButton>
        </ActionForm>
      </section>

      <div className="h-[32rem] overflow-hidden rounded-[28px] bg-panel shadow-xl lg:sticky lg:top-5 lg:h-[calc(100dvh-2.5rem)]">
        <iframe ref={frame} key={version} onLoad={paint} title="Preview of your stream" src={`/${slug}`} className="size-full" />
      </div>
    </div>
  );
}
