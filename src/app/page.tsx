import { GlassLink } from "@/components/glass-link";
import { HeroStream } from "@/components/hero-stream";
import { PresetDemo, VisibilityDemo } from "@/components/landing-demos";
import { TelegramButton } from "@/components/telegram-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { telegramReady } from "@/lib/auth";
import { getViewer } from "@/lib/data";

export default async function Home() {
  const viewer = await getViewer();
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-5">
      <header className="flex items-center justify-between py-5">
        <span className="display text-2xl">pluto</span>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <GlassLink href={viewer ? "/dashboard" : "/sign-in"} size="lg">
            {viewer ? "Your stream" : "Sign in"}
          </GlassLink>
        </div>
      </header>

      <main>
        <section className="pt-10 text-center md:pt-14">
          <h1 className="display mx-auto max-w-[14ch] text-[clamp(2.75rem,7.2vw,5.5rem)]">A small planet for your posts</h1>
          <p className="mx-auto mt-5 max-w-[44ch] text-lg text-pretty md:text-xl">Write short posts, style the page yourself, and decide who gets to read them.</p>
          <div className="mt-7">
            {viewer || !telegramReady ? (
              <GlassLink href={viewer ? "/dashboard" : "/sign-in"} size="lg" material="tinted" className="bg-primary text-on-primary">
                {viewer ? "Write a drop" : "Start your stream"}
              </GlassLink>
            ) : (
              <TelegramButton />
            )}
          </div>
          <div className="mt-14">
            <HeroStream />
          </div>
        </section>

        <section className="mt-24 grid gap-4 md:mt-32 md:grid-cols-12">
          <div className="panel flex flex-col md:col-span-7">
            <h2 className="display text-3xl">You choose who reads</h2>
            <VisibilityDemo />
          </div>
          <div className="panel md:col-span-5">
            <h2 className="display text-3xl">Make it look like yours</h2>
            <PresetDemo />
          </div>
          <div className="panel md:col-span-12 md:flex md:items-baseline md:justify-between md:gap-12">
            <h2 className="display shrink-0 text-3xl">Leave whenever you like</h2>
            <p className="mt-3 max-w-[58ch] text-pretty text-soft md:mt-0">Every drop downloads as Markdown or JSON. Public streams come with RSS and JSON feeds, so readers don&apos;t need an account.</p>
          </div>
        </section>
      </main>

      <footer className="panel mt-4 mb-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 text-[13px] text-soft">
        <p className="max-w-[70ch]">Photo of Pluto by NASA, Johns Hopkins APL and Southwest Research Institute. We edited it for day and night. NASA doesn&apos;t endorse pluto.</p>
        <a href="https://github.com/0xsoydev/pluto" className="link">
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
