"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteDrop } from "@/app/actions";
import { Composer } from "@/components/composer";
import { Icon } from "@/components/icon";
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from "@/components/liquid-glass/glass-dialog";
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuTrigger } from "@/components/liquid-glass/glass-menu";
import { toast } from "@/components/liquid-glass/glass-toast";

export function DropItem({ drop, href, date, children }: { drop: { id: string; body: string; tags: string[] }; href: string; date: string; children: React.ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);
  if (editing)
    return (
      <div className="panel">
        <Composer drop={drop} onDone={() => setEditing(false)} />
      </div>
    );
  return (
    <article className="panel">
      <div className="text-[17px]">{children}</div>
      <footer className="mt-4 flex items-center gap-4 text-sm text-soft">
        <Link href={href} className="link">
          {date}
        </Link>
        <span className="min-w-0 flex-1 truncate">{drop.tags.map((t) => `#${t}`).join(" ")}</span>
        <GlassMenu>
          <GlassMenuTrigger aria-label="Drop actions" className="!h-10 w-10 !px-0">
            <Icon name="more" />
          </GlassMenuTrigger>
          <GlassMenuContent align="end">
            <GlassMenuItem onSelect={() => setEditing(true)}>
              <Icon name="write" /> Edit
            </GlassMenuItem>
            <GlassMenuItem
              onSelect={async () => {
                await navigator.clipboard.writeText(new URL(href, location.origin).href);
                toast.success("Link copied");
              }}
            >
              <Icon name="copy" /> Copy link
            </GlassMenuItem>
            <GlassMenuSeparator />
            <GlassMenuItem destructive onSelect={() => setAsking(true)}>
              <Icon name="delete" /> Delete
            </GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
      </footer>
      <GlassDialog alert open={asking} onOpenChange={setAsking}>
        <GlassDialogContent>
          <GlassDialogTitle>Delete this drop?</GlassDialogTitle>
          <GlassDialogDescription>It disappears from your stream and feeds. This can&apos;t be undone.</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>Cancel</GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={() => deleteDrop(drop.id).catch(() => toast.error("The drop wasn't deleted. Try again."))}>
              Delete drop
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </article>
  );
}
