"use client";

import { GlassButton } from "@/components/liquid-glass/glass-button";
import { toast } from "@/components/liquid-glass/glass-toast";
import { authClient } from "@/lib/auth-client";

export function AddPasskey() {
  return (
    <GlassButton
      size="md"
      onClick={async () => {
        const r = await authClient.passkey.addPasskey({ name: "pluto" });
        if (r?.error) toast.error(r.error.message ?? "Couldn't add the passkey");
        else toast.success("Passkey added");
      }}
    >
      Add a passkey
    </GlassButton>
  );
}
