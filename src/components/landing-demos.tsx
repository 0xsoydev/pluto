"use client";

import { useState } from "react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import type { Visibility } from "@/db/schema";
import { FONTS, PRESETS } from "@/lib/theme";

const SEEN: Record<Visibility, { label: string; title: string; text: string }> = {
  public: { label: "Public", title: "Field notes", text: "Frost on the inside of the tent this morning. The stove still lit first try." },
  unlisted: { label: "Unlisted", title: "Field notes", text: "Same page, but only for people who have the address. Search engines stay out." },
  followers: { label: "Followers", title: "Request to follow", text: "They see the name and a button. You decide who gets in, and you can remove them later." },
  private: { label: "Only me", title: "Nothing here", text: "To everyone else the page doesn't exist. There's no secret link to guess." },
};

export function VisibilityDemo() {
  const [v, setV] = useState<Visibility>("followers");
  return (
    <div className="mt-6 flex flex-1 flex-col items-start">
      <GlassTabs
        aria-label="Who can read it"
        value={v}
        onValueChange={setV}
        options={(Object.keys(SEEN) as Visibility[]).map((value) => ({ value, label: <span className="-mx-2 sm:mx-0">{SEEN[value].label}</span> }))}
        highlightClassName="bg-white dark:bg-[#39415a]"
      />
      <div className="mt-5 min-h-36 w-full flex-1 rounded-[20px] bg-raised p-5" aria-live="polite">
        <p className="text-[13px] text-soft">What a stranger sees</p>
        <p className="mt-2 text-xl font-semibold">{SEEN[v].title}</p>
        <p className="mt-1 text-soft">{SEEN[v].text}</p>
      </div>
    </div>
  );
}

export function PresetDemo() {
  const [name, setName] = useState<keyof typeof PRESETS>("pinboard");
  const p = PRESETS[name];
  return (
    <div className="mt-6">
      <div className="min-h-44 p-5 transition-colors duration-300" style={{ background: p.bg, color: p.fg, fontFamily: FONTS[p.font], borderRadius: p.radius + 4, boxShadow: "inset 0 0 0 1px var(--line)" }}>
        <p className="text-xl font-semibold">Reading list</p>
        <p className="mt-2 leading-relaxed">
          Finished <span style={{ color: p.accent, textDecoration: "underline" }}>The Dispossessed</span>. The wall around the spaceport is the whole book in one image.
        </p>
        <p className="mt-3 text-[13px]" style={{ color: p.muted }}>
          Dec 8, 11:03 PM
        </p>
      </div>
      <div className="mt-4 flex gap-3" role="group" aria-label="Theme">
        {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k}
            aria-pressed={k === name}
            onClick={() => setName(k)}
            className="size-11 rounded-full transition-transform duration-200 hover:scale-110 active:scale-95 aria-pressed:scale-110"
            style={{ background: `linear-gradient(135deg, ${PRESETS[k].bg} 50%, ${PRESETS[k].accent} 50%)`, boxShadow: k === name ? "0 0 0 3px var(--panel), 0 0 0 5px var(--text)" : "inset 0 0 0 1px var(--line)" }}
          />
        ))}
      </div>
    </div>
  );
}
