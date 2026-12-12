"use client";

import { ThemeProvider } from "next-themes";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
      <GlassToaster />
    </ThemeProvider>
  );
}
