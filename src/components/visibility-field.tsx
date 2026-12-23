"use client";

import { useState } from "react";
import { TabsField } from "@/components/tabs-field";
import type { Visibility } from "@/db/schema";

const OPTIONS: { value: Visibility; label: string; hint: string }[] = [
  { value: "public", label: "Public", hint: "Anyone can read it, including search engines and RSS readers." },
  { value: "unlisted", label: "Unlisted", hint: "Anyone with the address can read it. Search engines are told to stay away." },
  { value: "followers", label: "Followers", hint: "Only people you approve. Each gets a private RSS link you can switch off. People who already follow you keep access." },
  { value: "private", label: "Only me", hint: "Nobody else can see it, not even approved followers." },
];

export function VisibilityField({ defaultValue }: { defaultValue: Visibility }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <>
      <TabsField name="visibility" label="Who can read it" options={OPTIONS} defaultValue={defaultValue} onChange={setValue} />
      <p className="hint mt-3" aria-live="polite">
        {OPTIONS.find((o) => o.value === value)?.hint}
      </p>
    </>
  );
}
