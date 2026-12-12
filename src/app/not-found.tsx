import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Nothing here</h1>
      <p className="mt-3 text-soft">This stream or drop doesn&apos;t exist, or it isn&apos;t shared with you.</p>
      <Link href="/" className="mt-6 text-accent underline underline-offset-2">
        Go to pluto
      </Link>
    </main>
  );
}
