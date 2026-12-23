export const FONTS = {
  mona: "var(--font-mona), system-ui, sans-serif",
  literata: "var(--font-literata), Georgia, serif",
  mono: "var(--font-plex-mono), ui-monospace, monospace",
  georgia: "Georgia, 'Times New Roman', serif",
  system: "system-ui, sans-serif",
} as const;

export type ThemeTokens = {
  bg: string;
  fg: string;
  muted: string;
  accent: string;
  surface: string;
  font: keyof typeof FONTS;
  width: number;
  radius: number;
  layout: "list" | "cards";
  backdrop: "none" | "day" | "night";
};

export const PRESETS = {
  day: { bg: "#ffffff", fg: "#12151c", muted: "#555d6b", accent: "#2b4fc7", surface: "#f1f3f7", font: "mona", width: 680, radius: 16, layout: "list", backdrop: "day" },
  night: { bg: "#10131c", fg: "#eef1f8", muted: "#9aa3b5", accent: "#a9bdf5", surface: "#1b2030", font: "mona", width: 680, radius: 16, layout: "list", backdrop: "night" },
  ledger: { bg: "#f6f6f3", fg: "#111111", muted: "#636363", accent: "#1f4fd1", surface: "#ffffff", font: "mono", width: 720, radius: 0, layout: "list", backdrop: "none" },
  pinboard: { bg: "#e9e4f2", fg: "#221a33", muted: "#655a7d", accent: "#a62a62", surface: "#ffffff", font: "literata", width: 820, radius: 14, layout: "cards", backdrop: "none" },
} satisfies Record<string, ThemeTokens>;

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;

export function parseTokens(input: unknown): ThemeTokens {
  const d = PRESETS.day;
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const color = (k: "bg" | "fg" | "muted" | "accent" | "surface") =>
    typeof o[k] === "string" && HEX.test(o[k]) ? (o[k] as string).toLowerCase() : d[k];
  return {
    bg: color("bg"),
    fg: color("fg"),
    muted: color("muted"),
    accent: color("accent"),
    surface: color("surface"),
    font: typeof o.font === "string" && o.font in FONTS ? (o.font as ThemeTokens["font"]) : d.font,
    width: clamp(o.width, 420, 1100, d.width),
    radius: clamp(o.radius, 0, 32, d.radius),
    layout: o.layout === "cards" ? "cards" : "list",
    backdrop: o.backdrop === "day" || o.backdrop === "night" ? o.backdrop : "none",
  };
}

export const streamScope = (id: string) => `.stream[data-stream="${id}"]`;

export const varsCss = (t: ThemeTokens) =>
  `--bg:${t.bg};--fg:${t.fg};--muted:${t.muted};--accent:${t.accent};--surface:${t.surface};--font:${FONTS[t.font]};--width:${t.width}px;--radius:${t.radius}px`;

export const tokensCss = (t: ThemeTokens, id: string) => `@layer components{${streamScope(id)}{${varsCss(t)}}}`;
