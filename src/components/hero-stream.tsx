"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Icon } from "@/components/icon";

gsap.registerPlugin(useGSAP);

const NEW_DROP = "Saw Pluto through a friend's telescope tonight. A dot, but a very meaningful dot.";

const DROPS = [
  { at: "Dec 11, 9:12 PM", body: "Bread attempt four: 78% hydration was too much for this flour. Back to 72 next weekend." },
  { at: "Dec 10, 7:41 AM", body: "The 7:40 train is late every Monday. Writing it down so I stop being surprised." },
];

export function HeroStream() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const typed = root.current!.querySelector("[data-typed]")!;
        const idle = typed.textContent;
        const state = { n: 0 };
        gsap
          .timeline({ delay: 0.7 })
          .set("[data-new]", { height: 0, opacity: 0 })
          .to(state, { n: NEW_DROP.length, duration: 2.4, ease: "none", onUpdate: () => void (typed.textContent = NEW_DROP.slice(0, Math.round(state.n))) })
          .to("[data-post]", { scale: 0.92, duration: 0.12, delay: 0.3 })
          .to("[data-post]", { scale: 1, duration: 0.25, ease: "power3.out" })
          .add(() => void (typed.textContent = idle))
          .to("[data-new]", { height: "auto", opacity: 1, duration: 0.8, ease: "power3.out" });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="panel mx-auto w-full max-w-[42rem] text-left">
      <div className="flex items-end gap-4 rounded-[20px] bg-raised p-4">
        <p data-typed className="min-h-14 flex-1 text-[17px] leading-7 text-soft">
          What&apos;s on your mind?
        </p>
        <span data-post className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
          <Icon name="up" />
        </span>
      </div>
      <ol className="text-pretty text-[17px] leading-relaxed">
        <li data-new className="overflow-hidden">
          <p className="pt-6">{NEW_DROP}</p>
          <p className="mt-1 text-[13px] text-soft">Just now</p>
        </li>
        {DROPS.map((d) => (
          <li key={d.at} className="pt-6">
            <p>{d.body}</p>
            <p className="mt-1 text-[13px] text-soft">{d.at}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
