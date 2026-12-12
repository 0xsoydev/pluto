import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { socialProviders } from "@/lib/auth";
import { getViewer } from "@/lib/data";
import { SignIn } from "./sign-in";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const next = (await searchParams).next;
  const to = typeof next === "string" && /^\/[a-z0-9-]*$/.test(next) ? next : "/dashboard";
  if (await getViewer()) redirect(to);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-16">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Sign in to pluto</h1>
      <p className="mt-3 text-soft">No passwords here. Use a passkey from this device or your password manager, or an account you already have.</p>
      <SignIn providers={socialProviders} next={to} />
    </main>
  );
}
