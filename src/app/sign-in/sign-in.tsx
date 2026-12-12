"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { authClient } from "@/lib/auth-client";

const LABEL = { github: "Continue with GitHub", google: "Continue with Google" } as const;

export function SignIn({ providers, next }: { providers: (keyof typeof LABEL)[]; next: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const done = (r: { error: { message?: string } | null }) => {
    if (r.error) return setError(r.error.message ?? "That didn't work. Try again.");
    router.replace(next);
    router.refresh();
  };

  return (
    <div className="mt-10 flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Have an account?</h2>
        <div className="flex flex-wrap gap-2.5">
          <GlassButton size="lg" material="tinted" className="bg-accent text-page" onClick={async () => done(await authClient.signIn.passkey())}>
            Sign in with a passkey
          </GlassButton>
          {providers.map((p) => (
            <GlassButton key={p} size="lg" onClick={() => authClient.signIn.social({ provider: p, callbackURL: next })}>
              {LABEL[p]}
            </GlassButton>
          ))}
        </div>
      </section>

      <form
        className="flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          done(await authClient.passkey.addPasskey({ context: name, name: "pluto", createSession: true }));
        }}
      >
        <h2 className="text-sm font-semibold">New here?</h2>
        <label htmlFor="name" className="text-sm text-soft">
          Your name, as readers will see it
        </label>
        <div className="flex flex-wrap items-center gap-2.5">
          <GlassInput id="name" size="lg" required maxLength={50} autoComplete="name" value={name} onValueChange={(v) => setName(v)} className="w-64" />
          <GlassButton type="submit" size="lg">
            Create a passkey
          </GlassButton>
        </div>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-800 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
