import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { TelegramButton } from "@/components/telegram-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { telegramReady } from "@/lib/auth";
import { getViewer } from "@/lib/data";

export const metadata: Metadata = { title: "Sign in" };

const errorText = (code: string) =>
  code === "access_denied"
    ? "You cancelled the Telegram login. Try again when you're ready."
    : code.startsWith("state_") || code === "please_restart_the_process"
      ? "That login expired. Try again."
      : "Telegram couldn't confirm it was you. Try again.";

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  const to = typeof next === "string" && /^\/[a-z0-9-]*$/.test(next) ? next : "/dashboard";
  if (await getViewer()) redirect(to);
  return (
    <div className="flex min-h-dvh flex-col px-5">
      <header className="mx-auto flex w-full max-w-[69.5rem] items-center justify-between py-5">
        <Link href="/" className="display text-2xl">
          pluto
        </Link>
        <ThemeToggle />
      </header>
      <main className="grid flex-1 place-items-center pb-24">
        <GlassCard className="w-full max-w-[25rem] rounded-[36px] px-7 py-9 text-center">
          <h1 className="display text-[2rem]">Welcome to pluto</h1>
          {typeof error === "string" && (
            <p role="alert" className="mt-4 text-[15px] font-medium text-danger">
              {errorText(error)}
            </p>
          )}
          <div className="mt-7">
            {telegramReady ? <TelegramButton next={to} className="w-full" /> : <p>Telegram login isn&apos;t set up on this site yet.</p>}
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
