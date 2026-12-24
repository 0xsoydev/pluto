import { expect, test } from "bun:test";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { hashtags, toMarkdown, type Entity } from "./telegram";

const md = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify);
const html = (text: string, entities?: Entity[]) => String(md.processSync(toMarkdown(text, entities)));
const on = (text: string, part: string, type: string, extra: Partial<Entity> = {}): Entity => ({ type, offset: text.indexOf(part), length: part.length, ...extra });

test.each<[string, string, [string, string, Partial<Entity>?][], string]>([
  ["plain", "hello", [], "<p>hello</p>"],
  ["bold after an emoji", "👋 hi there", [["hi", "bold"]], "<p>👋 <strong>hi</strong> there</p>"],
  ["bold with a trailing space", "so good today", [["good ", "bold"]], "<p>so <strong>good</strong> today</p>"],
  ["part of a word", "unbelievable", [["believ", "italic"]], "<p>un<em>believ</em>able</p>"],
  ["nested", "a big deal", [["big deal", "bold"], ["deal", "italic"]], "<p>a <strong>big <em>deal</em></strong></p>"],
  ["same range twice", "wow", [["wow", "italic"], ["wow", "bold"]], "<p><em><strong>wow</strong></em></p>"],
  ["strikethrough", "old new", [["old", "strikethrough"]], "<p><del>old</del> new</p>"],
  ["bold across paragraphs", "one\n\ntwo", [["one\n\ntwo", "bold"]], "<p><strong>one</strong></p>\n<p><strong>two</strong></p>"],
  ["link", "read this", [["this", "text_link", { url: "https://a.test/x_(y)?q=<b>" }]], '<p>read <a href="https://a.test/x_(y)?q=%3Cb%3E">this</a></p>'],
  ["line breaks", "one\ntwo\n\nthree", [], "<p>one<br>\ntwo</p>\n<p>three</p>"],
  ["code with a backtick", "run a`b now", [["a`b", "code"]], "<p>run <code>a`b</code> now</p>"],
  ["code block", "see\nif (a) {\n  b\n}\nok", [["if (a) {\n  b\n}", "pre", { language: "js" }]], '<p>see</p>\n<pre><code class="language-js">if (a) {\n  b\n}\n</code></pre>\n<p>ok</p>'],
  ["code block with a fence inside", "```", [["```", "pre"]], "<pre><code>```\n</code></pre>"],
  ["quote ends where it should", "he said\nq1\nq2\nafter", [["q1\nq2", "blockquote"], ["q2", "bold"]], "<p>he said</p>\n<blockquote>\n<p>q1<br>\n<strong>q2</strong></p>\n</blockquote>\n<p>after</p>"],
  ["quote and bold on the same text", "q", [["q", "bold"], ["q", "blockquote"]], "<blockquote>\n<p><strong>q</strong></p>\n</blockquote>"],
  ["brackets in a link", "see a]b\\", [["a]b\\", "text_link", { url: "https://a.test" }]], '<p>see <a href="https://a.test">a]b\\</a></p>'],
  ["code in a link", "x[0]", [["x[0]", "text_link", { url: "https://a.test" }], ["x[0]", "code"]], '<p><a href="https://a.test"><code>x[0]</code></a></p>'],
  ["bold punctuation inside a word is dropped, not shown as stars", 'a"b"c', [['"b"', "bold"]], '<p>a"b"c</p>'],
  ["bold code inside a word", "abc", [["b", "bold"], ["b", "code"]], "<p>a<code>b</code>c</p>"],
  ["bold punctuation between spaces", 'a "b" c', [['"b"', "bold"]], '<p>a <strong>"b"</strong> c</p>'],
  ["code block with an odd language", "x", [["x", "pre", { language: "j`s" }]], '<pre><code class="language-js">x\n</code></pre>'],
  ["typed Markdown works", "**hi** 2 * 3", [], "<p><strong>hi</strong> 2 * 3</p>"],
  ["bold ending in punctuation before a word", "hello!now", [["hello!", "bold"]], "<p>hello!now</p>"],
  ["bold starting with punctuation after a word", "now!hello", [["!hello", "bold"]], "<p>now!hello</p>"],
  ["struck bold inside a word", "abc", [["b", "bold"], ["b", "strikethrough"]], "<p>a<del>b</del>c</p>"],
  ["one opening bracket in a link", "see a[b", [["a[b", "text_link", { url: "https://a.test" }]], '<p>see <a href="https://a.test">a[b</a></p>'],
  ["backslash before and inside bold", "a\\b C:\\ ok", [["b", "bold"], ["C:\\", "bold"]], "<p>a\\<strong>b</strong> <strong>C:\\</strong> ok</p>"],
  ["backslash before code and links", "a\\b\\c", [["b", "code"], ["c", "text_link", { url: "https://a.test/x\\" }]], '<p>a\\<code>b</code>\\<a href="https://a.test/x%5C">c</a></p>'],
  ["exclamation mark before a link isn't an image", "Look!here", [["here", "text_link", { url: "https://a.test" }]], '<p>Look!<a href="https://a.test">here</a></p>'],
  ["star next to bold", "5*x", [["x", "bold"]], "<p>5*<strong>x</strong></p>"],
  ["touching bold", "foobar", [["foo", "bold"], ["bar", "bold"]], "<p><strong>foobar</strong></p>"],
  ["touching code", "ab", [["a", "code"], ["b", "code"]], "<p><code>ab</code></p>"],
  ["code cut short by a link's formatting", "ab[", [["ab[", "text_link", { url: "https://a.test" }], ["ab", "bold"], ["b", "code"], ["[", "code"]], '<p><a href="https://a.test"><strong>a<code>b</code></strong>[</a></p>'],
  ["bold italic inside a word", "abc", [["b", "bold"], ["b", "italic"]], "<p>a<em><strong>b</strong></em>c</p>"],
  ["inner formatting listed first", "big deal", [["big", "italic"], ["big deal", "bold"]], "<p><strong><em>big</em> deal</strong></p>"],
  ["backtick next to code", "a`b", [["b", "code"]], "<p>a`<code>b</code></p>"],
  ["tilde next to strikethrough", "a ~b", [["b", "strikethrough"]], "<p>a ~<del>b</del></p>"],
  ["tilde after strikethrough", "b~ now", [["b", "strikethrough"]], "<p><del>b</del>~ now</p>"],
  ["typed escape before bold", "a\\\\b", [["b", "bold"]], "<p>a\\<strong>b</strong></p>"],
  ["bold link address", "https://a.test/x now", [["https://a.test/x", "bold"], ["https://a.test/x", "url"]], '<p><strong><a href="https://a.test/x">https://a.test/x</a></strong> now</p>'],
  ["list", "- a\n- b", [], "<ul>\n<li>a</li>\n<li>b</li>\n</ul>"],
  ["unknown formatting is left as text", "hi @ada", [["@ada", "mention"]], "<p>hi @ada</p>"],
])("Telegram formatting: %s", (_, text, parts, expected) => {
  expect(html(text, parts.map(([part, type, extra]) => on(text, part, type, extra)))).toBe(expected);
});

test("hashtags become tags", () => {
  const text = "#Tea and #late_night@pluto # not";
  expect(hashtags(text, [on(text, "#Tea", "hashtag"), on(text, "#late_night@pluto", "hashtag")])).toBe("#Tea #late-night");
});

test("formatting never changes the words", () => {
  let seed = 7;
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const parts = ["a", "b", "cd", " ", "\n", '"', "!", ".", "[", "]", "\\", "👋"];
  const words = (s: string) => s.replace(/\s+/g, " ").trim();
  for (let run = 0; run < 5000; run++) {
    const text = Array.from({ length: 2 + random(8) }, () => parts[random(parts.length)]).join("");
    if (!text.trim() || /\\[!-/:-@[-`{-~]|[ \n]{2}/.test(text)) continue;
    const entities: Entity[] = [];
    for (let i = 0; i < 1 + random(5); i++) {
      const offset = random(text.length);
      const e = { type: ["bold", "italic", "strikethrough", "code", "text_link"][random(5)], offset, length: 1 + random(text.length - offset), url: "https://a.test" };
      const apart = (o: Entity) => o.offset + o.length <= e.offset || e.offset + e.length <= o.offset;
      const nested = (a: Entity, b: Entity) => a.type !== b.type && a.type !== "code" && a.offset <= b.offset && a.offset + a.length >= b.offset + b.length;
      if (entities.every((o) => apart(o) || nested(o, e) || (e.length > o.length && nested(e, o)))) entities.push(e);
    }
    const seen = html(text, entities).replace(/<[^>]+>/g, "").replace(/&#x3C;/g, "<").replace(/&#x26;/g, "&");
    expect({ text, entities, seen: words(seen) }).toEqual({ text, entities, seen: words(text) });
  }
});
