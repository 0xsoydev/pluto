import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { GlassLink } from "@/components/glass-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { db } from "@/db";
import { stream } from "@/db/schema";
import { getViewer } from "@/lib/data";
import { SignOut } from "./sign-out";

const LINKS = [
  ["/dashboard", "Write"],
  ["/dashboard/settings", "Settings"],
  ["/dashboard/theme", "Theme"],
  ["/dashboard/followers", "Followers"],
  ["/dashboard/following", "Following"],
] as const;

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  const [s] = await db.select({ slug: stream.slug }).from(stream).where(eq(stream.ownerId, viewer.id)).limit(1);
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Link href="/" className="font-serif text-2xl font-semibold tracking-tight">
          pluto
        </Link>
        <div className="flex items-center gap-2.5">
          {s && (
            <GlassLink href={`/${s.slug}`} size="md">View stream</GlassLink>
          )}
          <ThemeToggle />
          <SignOut />
        </div>
      </header>
      {s && (
        <nav aria-label="Dashboard" className="mb-10 flex flex-wrap gap-x-6 gap-y-2 border-b border-line pb-3 text-sm">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="text-soft hover:text-text">
              {label}
            </Link>
          ))}
        </nav>
      )}
      {children}
    </div>
  );
}
