import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountMenu } from "@/components/account-menu";
import { DashNav } from "@/components/dash-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { getMyStream, getViewer } from "@/lib/data";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  const s = await getMyStream();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 sm:px-5">
      <header className="flex items-center justify-between gap-4 py-5">
        <Link href="/" className="display text-2xl">
          pluto
        </Link>
        {s && <DashNav />}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <AccountMenu name={viewer.name} image={viewer.image} slug={s?.slug} />
        </div>
      </header>
      <main className="mt-4 md:mt-10">{children}</main>
    </div>
  );
}
