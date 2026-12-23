"use client";

import { useState } from "react";
import { newFeedToken } from "@/app/actions";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { toast } from "@/components/liquid-glass/glass-toast";

export function FeedLink({ streamId }: { streamId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  if (url)
    return (
      <span className="flex items-center gap-2 text-sm">
        <input readOnly value={url} aria-label="Your private RSS link" className="field !w-56 font-mono !text-xs" onFocus={(e) => e.currentTarget.select()} />
        <GlassButton
          material="tinted"
          className="bg-raised text-text"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            toast.success("Copied", { description: "Only you should have this link. Make a new one if it leaks." });
          }}
        >
          Copy
        </GlassButton>
      </span>
    );
  return (
    <GlassButton
      material="tinted"
      className="bg-raised text-text"
      onClick={async () => {
        const r = await newFeedToken(streamId);
        if (r.url) setUrl(new URL(r.url, location.origin).href);
        else toast.error(r.error ?? "Couldn't make a link");
      }}
    >
      New private RSS link
    </GlassButton>
  );
}
