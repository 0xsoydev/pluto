"use client";

import Link from "next/link";
import { GlassButton, type GlassButtonProps } from "@/components/liquid-glass/glass-button";

export function GlassLink({ href, children, ...props }: { href: string; children: React.ReactNode } & Pick<GlassButtonProps, "size" | "material" | "className" | "icon" | "iconPosition">) {
  return (
    <GlassButton asChild {...props}>
      <Link href={href}>{children}</Link>
    </GlassButton>
  );
}
