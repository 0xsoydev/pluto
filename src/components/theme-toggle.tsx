"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/icon";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { sweepFrom, sweepPage, warmSweep } from "@/components/liquid-glass/glass-sweep";

const TURN = { look: "band", gather: 420, hold: 1, strike: 1, snap: 440, release: 220, run: 1700, tight: 22, curve: 0.16, alpha: 1.1, brightness: 1.15, dim: 1.2, swell: 0.2, tones: 0, soft: 1.2, dusk: 0.09, wake: 0 } as const;
const DUSK = ["#1b2a72", "#5b7be6", "#a9bdf5", "#eaf0ff"];
const DAWN = ["#c98a45", "#efc07e", "#f8e2b8", "#fffaf0"];

const noop = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    for (const photo of ["day", "night"]) new Image().src = `/pluto/${photo}.webp`;
    return warmSweep(box.current ?? undefined, "top");
  }, []);

  return (
    <span ref={box} className="inline-flex">
      <GlassButton
        size="lg"
        className="w-12 !px-0"
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        icon={<Icon name={dark ? "sun" : "moon"} />}
        onClick={(e) => {
          const next = dark ? "light" : "dark";
          const change = () => flushSync(() => setTheme(next));
          if (!sweepPage({ ...sweepFrom(e.currentTarget, "top"), colors: dark ? DAWN : DUSK, tune: TURN, work: Promise.resolve(), change })) change();
        }}
      />
    </span>
  );
}
