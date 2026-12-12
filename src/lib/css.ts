import { createHash } from "node:crypto";
import { generate, parse, walk } from "css-tree";

const AT_RULES = new Set(["media", "supports", "layer", "container", "keyframes"]);
const FUNCTIONS = new Set([
  "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "light-dark",
  "var", "calc", "min", "max", "clamp", "round", "mod", "rem", "abs", "sign",
  "linear-gradient", "radial-gradient", "conic-gradient",
  "repeating-linear-gradient", "repeating-radial-gradient", "repeating-conic-gradient",
  "translate", "translatex", "translatey", "translatez", "translate3d",
  "rotate", "rotatex", "rotatey", "rotatez", "rotate3d",
  "scale", "scalex", "scaley", "scalez", "scale3d",
  "skew", "skewx", "skewy", "matrix", "matrix3d", "perspective",
  "cubic-bezier", "steps", "linear", "counter", "counters", "minmax", "repeat", "fit-content",
  "blur", "brightness", "contrast", "drop-shadow", "grayscale", "hue-rotate", "invert", "opacity", "saturate", "sepia",
]);

export const MAX_CSS = 50_000;

export type CssResult = { ok: true; css: string } | { ok: false; error: string };

export function sanitizeCss(input: string, scope = ".stream"): CssResult {
  if (input.length > MAX_CSS) return { ok: false, error: `CSS is longer than ${MAX_CSS} characters` };
  if (/[\\<\u0000-\u0008\u000b\u000e-\u001f\u007f]/.test(input))
    return { ok: false, error: "Backslashes, “<” and control characters aren't allowed" };

  const errors: string[] = [];
  const ast = parse(input, {
    parseCustomProperty: true,
    onParseError: (e) => errors.push(e.message),
  });
  if (errors.length) return { ok: false, error: `CSS didn't parse: ${errors[0]}` };

  let error: string | null = null;
  walk(ast, (node) => {
    if (error) return;
    if (node.type === "Atrule" && !AT_RULES.has(node.name.toLowerCase().replace(/^-\w+-/, "")))
      error = `@${node.name} isn't allowed`;
    else if (node.type === "Url") error = "url() isn't allowed";
    else if (node.type === "Function" && !FUNCTIONS.has(node.name.toLowerCase()))
      error = `${node.name}() isn't allowed`;
    else if (node.type === "Raw" && /[({]/.test(node.value)) error = "Unparsed value isn't allowed";
    else if (node.type === "Declaration" && /^(-\w+-)?(behavior|binding)$/i.test(node.property))
      error = `${node.property} isn't allowed`;
  });
  if (error) return { ok: false, error };

  const prefix = `k${createHash("sha256").update(scope).digest("hex").slice(0, 8)}-`;
  const names = new Set<string>();
  walk(ast, {
    visit: "Atrule",
    enter(node) {
      if (!/keyframes$/i.test(node.name) || !node.prelude) return;
      walk(node.prelude, (n) => {
        if (n.type === "String") error = "Name keyframes without quotes";
        if (n.type === "Identifier") {
          names.add(n.name);
          n.name = prefix + n.name;
        }
      });
    },
  });
  if (error) return { ok: false, error };
  walk(ast, {
    visit: "Declaration",
    enter(node) {
      if (!/^(-\w+-)?animation(-name)?$/i.test(node.property)) return;
      walk(node.value, (n) => {
        if (n.type === "Identifier" && names.has(n.name)) n.name = prefix + n.name;
      });
    },
  });

  const css = generate(ast);
  return { ok: true, css: css ? `@layer user{@scope (${scope}){${css}}}` : "" };
}
