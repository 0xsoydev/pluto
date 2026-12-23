import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMyStream } from "@/lib/data";
import { parseTokens } from "@/lib/theme";
import { ThemeEditor } from "./theme-editor";

export const metadata: Metadata = { title: "Theme" };

export default async function ThemePage() {
  const s = await getMyStream();
  if (!s) redirect("/dashboard");
  return <ThemeEditor tokens={parseTokens(s.theme)} css={s.cssRaw} slug={s.slug} version={s.cssVersion} />;
}
