export const FONTS = {
  literata: "var(--font-literata), Georgia, serif",
  schibsted: "var(--font-schibsted), system-ui, sans-serif",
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
};

export const PRESETS = {
  haze: { bg: "#dce6ef", fg: "#1b1f2a", muted: "#5d6576", accent: "#7a3b2e", surface: "#eef3f7", font: "literata", width: 640, radius: 6, layout: "list" },
  night: { bg: "#0f1220", fg: "#e6e9f0", muted: "#8c93a3", accent: "#cdb08a", surface: "#171b2e", font: "literata", width: 640, radius: 6, layout: "list" },
  ledger: { bg: "#f6f6f3", fg: "#111111", muted: "#6b6b6b", accent: "#1f4fd1", surface: "#ffffff", font: "mono", width: 720, radius: 0, layout: "list" },
  pinboard: { bg: "#e9e4f2", fg: "#221a33", muted: "#6c6185", accent: "#b0306a", surface: "#ffffff", font: "schibsted", width: 820, radius: 14, layout: "cards" },
} satisfies Record<string, ThemeTokens>;

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;

export function parseTokens(input: unknown): ThemeTokens {
  const d = PRESETS.haze;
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
  };
}

export const streamScope = (id: string) => `.stream[data-stream="${id}"]`;

export function tokensCss(t: ThemeTokens, id: string) {
  return `@layer components{${streamScope(id)}{--bg:${t.bg};--fg:${t.fg};--muted:${t.muted};--accent:${t.accent};--surface:${t.surface};--font:${FONTS[t.font]};--width:${t.width}px;--radius:${t.radius}px}}`;
}
