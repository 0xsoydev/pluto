"use client";

import { useRouter } from "next/navigation";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { authClient } from "@/lib/auth-client";

export function SignOut() {
  const router = useRouter();
  return (
    <GlassButton
      size="md"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/");
        router.refresh();
      }}
    >
      Sign out
    </GlassButton>
  );
}
