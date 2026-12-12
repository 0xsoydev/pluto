import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyStream } from "@/lib/data";
import { parseTokens } from "@/lib/theme";
import { ThemeEditor } from "./theme-editor";

export const metadata: Metadata = { title: "Theme" };

export default async function ThemePage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  return (
    <>
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Make it look like yours</h1>
      <p className="mt-2 max-w-prose text-soft">
        Start from a preset, adjust the basics, then write your own CSS if you want full control. Your CSS only applies inside your stream.
      </p>
      <ThemeEditor tokens={parseTokens(s.theme)} css={s.cssRaw} slug={s.slug} version={s.cssVersion} />
    </>
  );
}
