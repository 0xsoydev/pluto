"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { Result } from "@/app/actions";
import { toast } from "@/components/liquid-glass/glass-toast";

export function ActionForm({
  action,
  children,
  className,
  resetOnOk = false,
}: {
  action: (state: Result, form: FormData) => Promise<Result>;
  children: React.ReactNode;
  className?: string;
  resetOnOk?: boolean;
}) {
  const [state, run, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    toast.success(state.ok);
    if (resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);

  return (
    <form
      ref={ref}
      className={className}
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {state?.error && (
        <p role="alert" className="mt-3 text-sm text-red-800 dark:text-red-300">
          {state.error}
        </p>
      )}
    </form>
  );
}
