"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function MotionList({ items, className }: { items: { key: string; node: React.ReactNode }[]; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <ul className={className}>
      <AnimatePresence initial={false}>
        {items.map((i) => (
          <motion.li
            key={i.key}
            layout={!reduce}
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            {i.node}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
