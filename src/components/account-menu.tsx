"use client";

import { useRouter } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from "@/components/liquid-glass/glass-menu";
import { authClient } from "@/lib/auth-client";

export function AccountMenu({ name, image, slug }: { name: string; image?: string | null; slug?: string }) {
  const router = useRouter();
  return (
    <GlassMenu>
      <GlassMenuTrigger aria-label="Account" className="w-12 !px-0">
        <Avatar name={name} image={image} size={34} />
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        {slug && (
          <GlassMenuItem onSelect={() => router.push(`/${slug}`)}>
            <Icon name="view" /> View stream
          </GlassMenuItem>
        )}
        <GlassMenuItem
          onSelect={async () => {
            await authClient.signOut();
            router.replace("/");
            router.refresh();
          }}
        >
          <Icon name="signOut" /> Sign out
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  );
}
