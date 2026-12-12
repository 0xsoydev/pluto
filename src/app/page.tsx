import { HeroStream } from "@/components/hero-stream";
import { GlassLink } from "@/components/glass-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { getViewer } from "@/lib/data";

const POINTS = [
  ["Private means private", "Pick who reads each stream: everyone, people with the link, followers you approve, or only you. No secret words in the address bar."],
  ["Readers ask first", "On a followers-only stream every follow is a request. Remove or block anyone, and their private RSS link stops working the same moment."],
  ["Your page, your CSS", "Choose colours and type without code, or write your own stylesheet. It's checked and kept inside your stream, so readers stay safe."],
  ["Take everything with you", "Download every drop as Markdown or JSON. Public streams have RSS and JSON feeds with links that actually resolve."],
] as const;

export default async function Home() {
  const viewer = await getViewer();
  return (
    <div className="mx-auto max-w-6xl px-5">
      <header className="flex items-center justify-between py-6">
        <span className="font-serif text-2xl font-semibold tracking-tight">pluto</span>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <GlassLink href={viewer ? "/dashboard" : "/sign-in"} size="md">{viewer ? "Your stream" : "Sign in"}</GlassLink>
        </div>
      </header>

      <main>
        <section className="grid items-center gap-12 py-12 md:grid-cols-[1.05fr_1fr] md:py-20">
          <div>
            <h1 className="max-w-[12ch] font-serif text-5xl leading-[1.02] font-semibold tracking-tight text-balance md:text-7xl">
              Post small. Keep it yours.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg text-soft">
              pluto is a stream of short posts — notes, links, logs, half-thoughts — on a page you style yourself, read by the people you choose.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-2.5">
              <GlassLink href={viewer ? "/dashboard" : "/sign-in"} size="lg" material="tinted" className="bg-accent text-page">Start your stream</GlassLink>
            </div>
          </div>
          <HeroStream />
        </section>

        <section aria-labelledby="why" className="border-t border-line py-16">
          <h2 id="why" className="sr-only">
            Why pluto
          </h2>
          <dl className="grid gap-x-16 gap-y-10 md:grid-cols-2">
            {POINTS.map(([term, text]) => (
              <div key={term}>
                <dt className="font-serif text-2xl font-semibold tracking-tight">{term}</dt>
                <dd className="mt-2 max-w-[52ch] text-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-4 border-t border-line py-8 text-sm text-soft">
        <span>pluto</span>
        <a href="https://github.com/0xsoydev/pluto" className="underline-offset-2 hover:underline">
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
