"use client";

import { blockUser, removeFollower } from "@/app/actions";
import { Icon } from "@/components/icon";
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from "@/components/liquid-glass/glass-menu";
import { toast } from "@/components/liquid-glass/glass-toast";

export function PersonMenu({ id, name, pending }: { id: string; name: string; pending: boolean }) {
  return (
    <GlassMenu>
      <GlassMenuTrigger aria-label={`Actions for ${name}`} className="!h-10 w-10 !px-0">
        <Icon name="more" />
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        <GlassMenuItem
          onSelect={async () => {
            await removeFollower(id);
            toast.success(pending ? "Request declined" : `${name} was removed`);
          }}
        >
          <Icon name="remove" /> {pending ? "Decline" : "Remove"}
        </GlassMenuItem>
        <GlassMenuItem
          destructive
          onSelect={async () => {
            await blockUser(id);
            toast.success(`${name} is blocked`);
          }}
        >
          <Icon name="block" /> Block
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  );
}
