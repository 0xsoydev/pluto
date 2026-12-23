import { expect, test } from "bun:test";
import { canView, followRequestStatus, hasPublicFeed, type Relation } from "./access";
import { MAX_CSS, sanitizeCss } from "./css";
import { parseTokens } from "./theme";

const rejected = [
  "@import url(https://evil.test/x.css);",
  '@import "https://evil.test/x.css";',
  "a{background:url(https://evil.test/?a)}",
  'input[value^="a"]{--x:url(https://evil.test/a)}body{background:var(--x)}',
  "@font-face{font-family:x;src:url(https://evil.test/?c);unicode-range:U+0041}",
  "a{width:expression(alert(1))}",
  "a{background:u\\rl(https://evil.test)}",
  "a{background:\\75rl(https://evil.test)}",
  "</style><script>alert(1)</script>",
  "a{-moz-binding:x}",
  "a{behavior:x}",
  'a{background-image:image-set("https://evil.test/a.png" 1x)}',
  'a{background-image:-webkit-image-set("https://evil.test/a.png" 1x)}',
  'a{background:src("https://evil.test")}',
  "@namespace svg url(http://www.w3.org/2000/svg);",
  "@property --x{syntax:'*';inherits:false}",
  "@page{margin:0}",
  "@-webkit-import url(x);",
  "a{color:red}\u0000",
  "x".repeat(MAX_CSS + 1),
];

test.each(rejected)("rejects %#", (css) => {
  expect(sanitizeCss(css).ok).toBe(false);
});

test("keeps safe CSS and confines it to the stream", () => {
  const r = sanitizeCss(
    ".drop{color:oklch(60% .1 30);transition:opacity .2s}@media (prefers-color-scheme:dark){:scope{--bg:#000}}@keyframes f{from{opacity:0}to{opacity:1}}@layer x{a{color:red}}",
  );
  expect(r.ok).toBe(true);
  if (!r.ok) return;
  expect(r.css.startsWith("@layer user{@scope (.stream){")).toBe(true);
  expect(r.css).toContain("color:oklch(");
  expect(r.css).toMatch(/@keyframes k[0-9a-f]{8}-f\{/);
  expect(sanitizeCss("").ok).toBe(true);
});

test("keyframes are private to the stream that defines them", () => {
  const a = sanitizeCss("@keyframes spin{to{opacity:0}}.drop{animation:spin 1s;animation-name:spin,fade}", '.stream[data-stream="a"]');
  const b = sanitizeCss("@keyframes spin{to{opacity:0}}", '.stream[data-stream="b"]');
  expect(a.ok && b.ok).toBe(true);
  if (!a.ok || !b.ok) return;
  const name = a.css.match(/@keyframes ([\w-]+)/)?.[1];
  expect(name).toBeDefined();
  expect(name).not.toBe("spin");
  expect(b.css).not.toContain(`@keyframes ${name}`);
  expect(a.css).toContain(`animation:${name} 1s`);
  expect(a.css).toContain(`animation-name:${name},fade`);
});

test("backdrop only accepts known photos", () => {
  expect(["day", "night", "none", "url(https://evil.test)", undefined].map((backdrop) => parseTokens({ backdrop }).backdrop)).toEqual(["day", "night", "none", "none", "none"]);
});

test("access matrix", () => {
  const rel: Relation[] = ["owner", "approved", "pending", "blocked", "none"];
  const view = (v: Parameters<typeof canView>[0]) => rel.filter((r) => canView(v, r));
  expect(view("public")).toEqual(rel);
  expect(view("unlisted")).toEqual(rel);
  expect(view("followers")).toEqual(["owner", "approved"]);
  expect(view("private")).toEqual(["owner"]);

  expect(followRequestStatus("public", "none")).toBe("approved");
  expect(followRequestStatus("unlisted", "none")).toBe("approved");
  expect(followRequestStatus("followers", "none")).toBe("pending");
  expect(followRequestStatus("private", "none")).toBeNull();
  for (const r of ["owner", "approved", "pending", "blocked"] as const)
    expect(followRequestStatus("followers", r)).toBeNull();

  expect(hasPublicFeed("public") && hasPublicFeed("unlisted")).toBe(true);
  expect(hasPublicFeed("followers") || hasPublicFeed("private")).toBe(false);
});
