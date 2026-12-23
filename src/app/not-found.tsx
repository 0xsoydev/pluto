import { GlassLink } from "@/components/glass-link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="panel w-full max-w-lg">
        <h1 className="display text-4xl">Nothing here</h1>
        <p className="mt-3 text-soft">This stream or drop doesn&apos;t exist, or it isn&apos;t shared with you.</p>
        <div className="mt-6">
          <GlassLink href="/" size="lg" material="tinted" className="bg-primary text-on-primary">
            Go to pluto
          </GlassLink>
        </div>
      </div>
    </main>
  );
}
