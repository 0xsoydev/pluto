"use client";

import { useState } from "react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";

export function TabsField<T extends string>({
  name,
  label,
  options,
  defaultValue,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly { value: T; label: string }[];
  defaultValue: T;
  onChange?: (v: T) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <GlassTabs
      aria-label={label}
      name={name}
      size="md"
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      options={options.map((o) => ({ value: o.value, label: <span className="-mx-2 sm:mx-0">{o.label}</span> }))}
      highlightClassName="bg-white dark:bg-[#39415a]"
    />
  );
}
