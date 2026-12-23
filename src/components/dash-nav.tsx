"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";
import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass/glass-button-group";

const LINKS: [string, string, IconName][] = [
  ["/dashboard", "Write", "write"],
  ["/dashboard/following", "Following", "following"],
  ["/dashboard/followers", "Followers", "followers"],
  ["/dashboard/theme", "Theme", "theme"],
  ["/dashboard/settings", "Settings", "settings"],
];

export function DashNav() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-4 z-40 mx-auto w-fit md:static md:mx-0">
      <GlassButtonGroup size="lg" material="clear" tint={0.7} aria-label="Pages">
        {LINKS.map(([href, label, icon]) => (
          <GlassButtonGroupItem key={href} asChild>
            <Link
              href={href}
              aria-label={label}
              aria-current={path === href ? "page" : undefined}
              className="transition-colors duration-200 hover:bg-black/5 aria-[current]:bg-black/10 dark:hover:bg-white/8 dark:aria-[current]:bg-white/15"
            >
              <Icon name={icon} />
              <span className="hidden md:inline">{label}</span>
            </Link>
          </GlassButtonGroupItem>
        ))}
      </GlassButtonGroup>
    </nav>
  );
}
