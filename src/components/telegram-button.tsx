"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { authClient } from "@/lib/auth-client";

export function TelegramButton({ next = "/dashboard", className = "" }: { next?: string; className?: string }) {
  const [error, setError] = useState(false);
  return (
    <>
      <GlassButton
        size="lg"
        material="tinted"
        className={`bg-telegram text-white ${className}`}
        icon={<Icon name="telegram" />}
        iconPosition="start"
        onClick={async () => {
          const r = await authClient.signIn.social({ provider: "telegram", callbackURL: next, errorCallbackURL: `/sign-in?next=${encodeURIComponent(next)}` });
          setError(!!r.error);
        }}
      >
        Continue with Telegram
      </GlassButton>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Telegram can&apos;t be reached right now. Try again in a moment.
        </p>
      )}
    </>
  );
}
