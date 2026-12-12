"use client";

import { useState } from "react";
import { saveTheme } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { TabsField } from "@/components/tabs-field";
import { FONTS, PRESETS, type ThemeTokens } from "@/lib/theme";

const COLORS = [
  ["bg", "Background"],
  ["fg", "Text"],
  ["muted", "Quiet text"],
  ["accent", "Links and accents"],
  ["surface", "Cards and code"],
] as const;

const FONT_LABELS: Record<keyof typeof FONTS, string> = {
  literata: "Literata (serif)",
  schibsted: "Schibsted Grotesk (sans)",
  mono: "IBM Plex Mono",
  georgia: "Georgia",
  system: "System UI",
};

const CSS_HINT = `/* Everything here applies only inside your stream. */
.drop { border-left: 2px solid var(--accent); padding-left: 1rem; }
@media (prefers-color-scheme: dark) { :scope { --bg: #101014; --fg: #eee; } }`;

export function ThemeEditor({ tokens, css, slug, version }: { tokens: ThemeTokens; css: string; slug: string; version: number }) {
  const [t, setT] = useState(tokens);
  const [preset, setPreset] = useState(0);
  const set = <K extends keyof ThemeTokens>(k: K, v: ThemeTokens[K]) => setT((p) => ({ ...p, [k]: v }));

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <ActionForm action={saveTheme} className="flex flex-col gap-7">
        <fieldset>
          <legend className="label">Presets</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PRESETS).map(([name, p]) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setT(p);
                  setPreset((n) => n + 1);
                }}
                className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm capitalize"
              >
                <span aria-hidden className="size-3.5 rounded-full" style={{ background: p.bg, boxShadow: `inset 0 0 0 3px ${p.accent}` }} />
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2.5">
          <legend className="label">Colours</legend>
          {COLORS.map(([k, label]) => (
            <label key={k} className="contents text-sm">
              <input type="color" name={k} value={t[k]} onChange={(e) => set(k, e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-line bg-transparent" />
              {label}
            </label>
          ))}
        </fieldset>

        <div>
          <label className="label" htmlFor="font">
            Font
          </label>
          <select id="font" name="font" value={t.font} onChange={(e) => set("font", e.target.value as ThemeTokens["font"])} className="field">
            {Object.entries(FONT_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm">
            <span className="label">Width {t.width}px</span>
            <input type="range" name="width" min={420} max={1100} step={10} value={t.width} onChange={(e) => set("width", Number(e.target.value))} className="w-full accent-current" />
          </label>
          <label className="text-sm">
            <span className="label">Corners {t.radius}px</span>
            <input type="range" name="radius" min={0} max={32} value={t.radius} onChange={(e) => set("radius", Number(e.target.value))} className="w-full accent-current" />
          </label>
        </div>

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
          <textarea id="css" name="css" rows={12} spellCheck={false} defaultValue={css} placeholder={CSS_HINT} className="field font-mono text-[13px] leading-relaxed" />
          <p className="hint">
            Selectors are scoped to your stream, so <code>:scope</code> is the whole page. External files, fonts and <code>url()</code> are blocked to keep readers safe.
            Variables: <code>--bg --fg --muted --accent --surface --font --width --radius</code>.
          </p>
        </div>

        <GlassButton type="submit" size="lg" material="tinted" className="self-start bg-accent text-page">
          Save theme
        </GlassButton>
      </ActionForm>

      <div className="min-h-[32rem] overflow-hidden rounded-2xl border border-line">
        <iframe key={version} title="Preview of your stream" src={`/${slug}`} className="size-full min-h-[32rem]" />
      </div>
    </div>
  );
}
