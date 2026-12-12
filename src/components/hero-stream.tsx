"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { GlassInput } from "@/components/liquid-glass/glass-input";

gsap.registerPlugin(useGSAP);

const NEW_DROP = "Saw Pluto through a friend's telescope tonight. A dot, but a very meaningful dot.";

const DROPS = [
  { at: "Dec 11, 9:12 PM", body: "Bread attempt four: 78% hydration was too much for this flour. Back to 72 next weekend." },
  { at: "Dec 10, 7:41 AM", body: "The 7:40 train is late every Monday. Writing it down so I stop being surprised." },
  { at: "Dec 8, 11:03 PM", body: "Finished The Dispossessed. The wall around the spaceport is the whole book in one image." },
];

export function HeroStream() {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { n: 0 };
        gsap
          .timeline({ delay: 0.6 })
          .set("[data-new]", { height: 0, opacity: 0, marginBottom: 0 })
          .to(state, {
            n: NEW_DROP.length,
            duration: 2.2,
            ease: "none",
            onUpdate: () => setTyped(NEW_DROP.slice(0, Math.round(state.n))),
          })
          .to({}, { duration: 0.35 })
          .add(() => setTyped(""))
          .to("[data-new]", { height: "auto", opacity: 1, marginBottom: "1.75rem", duration: 0.7, ease: "power3.out" })
          .from("[data-new] p", { y: -18, duration: 0.7, ease: "power3.out" }, "<");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative overflow-hidden rounded-[28px] border border-line bg-raised px-6 pt-24 pb-10">
      <div className="absolute inset-x-5 top-5 z-10">
        <GlassInput readOnly tabIndex={-1} aria-hidden value={typed} clearable={false} placeholder="Write a drop…" size="lg" className="w-full" />
      </div>
      <ol className="font-serif text-[17px] leading-relaxed">
        <li data-new className="mb-7 overflow-hidden">
          <p>{NEW_DROP}</p>
          <p className="mt-1 font-sans text-xs text-soft">just now</p>
        </li>
        {DROPS.map((d) => (
          <li key={d.at} className="mb-7 last:mb-0">
            <p>{d.body}</p>
            <p className="mt-1 font-sans text-xs text-soft">{d.at}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
