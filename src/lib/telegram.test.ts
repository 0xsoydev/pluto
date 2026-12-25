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
  ["same range twice", "wow", [["wow", "italic"], ["wow", "bold"]], "<p><strong><em>wow</em></strong></p>"],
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
  ["bold punctuation inside a word", 'a"b"c', [['"b"', "bold"]], '<p>a<strong>"b"</strong>c</p>'],
  ["bold code inside a word", "abc", [["b", "bold"], ["b", "code"]], "<p>a<strong><code>b</code></strong>c</p>"],
  ["bold punctuation between spaces", 'a "b" c', [['"b"', "bold"]], '<p>a <strong>"b"</strong> c</p>'],
  ["code block with an odd language", "x", [["x", "pre", { language: "j`s" }]], '<pre><code class="language-j&#x60;s">x\n</code></pre>'],
  ["typed symbols stay as typed", "# **hi** 2*3*4 [x](y) &amp;", [], "<p># **hi** 2*3*4 [x](y) &#x26;amp;</p>"],
  ["typed star inside italic", "so 5*3 now", [["5*3", "italic"]], "<p>so <em>5*3</em> now</p>"],
  ["code in a quote", "q\n  x = 1\nz", [["q\n  x = 1", "blockquote"], ["  x = 1", "pre"]], "<blockquote>\n<p>q</p>\n<pre><code>  x = 1\n</code></pre>\n</blockquote>\n<p>z</p>"],
  ["quote starting mid-line", "a b", [["b", "blockquote"]], "<p>a</p>\n<blockquote>\n<p>b</p>\n</blockquote>"],
  ["bold running into a link", "see this page", [["see ", "bold"], ["this page", "text_link", { url: "https://a.test" }], ["this", "bold"]], '<p><strong>see</strong> <a href="https://a.test"><strong>this</strong> page</a></p>'],
  ["touching links", "ab", [["a", "text_link", { url: "https://a.test" }], ["b", "text_link", { url: "https://b.test" }]], '<p><a href="https://a.test">a</a><a href="https://b.test">b</a></p>'],
  ["addresses", "a.test https://b.test/_x_ me@c.test", [["a.test", "url"], ["https://b.test/_x_", "url"], ["me@c.test", "email"]], '<p><a href="https://a.test">a.test</a> <a href="https://b.test/_x_">https://b.test/_x_</a> <a href="mailto:me@c.test">me@c.test</a></p>'],
  ["bold ending in punctuation before a word", "hello!now", [["hello!", "bold"]], "<p><strong>hello!</strong>now</p>"],
  ["bold starting with punctuation after a word", "now!hello", [["!hello", "bold"]], "<p>now<strong>!hello</strong></p>"],
  ["struck bold inside a word", "abc", [["b", "bold"], ["b", "strikethrough"]], "<p>a<strong><del>b</del></strong>c</p>"],
  ["one opening bracket in a link", "see a[b", [["a[b", "text_link", { url: "https://a.test" }]], '<p>see <a href="https://a.test">a[b</a></p>'],
  ["backslash before and inside bold", "a\\b C:\\ ok", [["b", "bold"], ["C:\\", "bold"]], "<p>a\\<strong>b</strong> <strong>C:\\</strong> ok</p>"],
  ["backslash before code and links", "a\\b\\c", [["b", "code"], ["c", "text_link", { url: "https://a.test/x\\" }]], '<p>a\\<code>b</code>\\<a href="https://a.test/x%5C">c</a></p>'],
  ["exclamation mark before a link isn't an image", "Look!here", [["here", "text_link", { url: "https://a.test" }]], '<p>Look!<a href="https://a.test">here</a></p>'],
  ["star next to bold", "5*x", [["x", "bold"]], "<p>5*<strong>x</strong></p>"],
  ["touching bold", "foobar", [["foo", "bold"], ["bar", "bold"]], "<p><strong>foobar</strong></p>"],
  ["touching code", "ab", [["a", "code"], ["b", "code"]], "<p><code>ab</code></p>"],
  ["bold italic inside a word", "abc", [["b", "bold"], ["b", "italic"]], "<p>a<strong><em>b</em></strong>c</p>"],
  ["inner formatting listed first", "big deal", [["big", "italic"], ["big deal", "bold"]], "<p><strong><em>big</em> deal</strong></p>"],
  ["backtick next to code", "a`b", [["b", "code"]], "<p>a`<code>b</code></p>"],
  ["tilde next to strikethrough", "a ~b", [["b", "strikethrough"]], "<p>a ~<del>b</del></p>"],
  ["tilde after strikethrough", "b~ now", [["b", "strikethrough"]], "<p><del>b</del>~ now</p>"],
  ["bold link address", "https://a.test/x now", [["https://a.test/x", "bold"], ["https://a.test/x", "url"]], '<p><a href="https://a.test/x"><strong>https://a.test/x</strong></a> now</p>'],
  ["code touching struck code", "ab c", [["a", "code"], ["b c", "strikethrough"], ["b", "code"]], "<p><code>a</code><del><code>b</code> c</del></p>"],
  ["bold starting with a line break", "a\nb", [["\nb", "bold"]], "<p>a<br>\n<strong>b</strong></p>"],
  ["shorter bold inside italic", "big deal", [["big", "bold"], ["big deal", "italic"]], "<p><em><strong>big</strong> deal</em></p>"],
  ["indented code filling a quote", "  x = 1\n  y", [["  x = 1\n  y", "blockquote"], ["  x = 1\n  y", "pre"]], "<blockquote>\n<pre><code>  x = 1\n  y\n</code></pre>\n</blockquote>"],
  ["expandable quote", "q", [["q", "expandable_blockquote"]], "<blockquote>\n<p>q</p>\n</blockquote>"],
  ["address inside an address", "a.test/?u=https://b.test", [["a.test/?u=https://b.test", "url"]], '<p><a href="https://a.test/?u=https://b.test">a.test/?u=https://b.test</a></p>'],
  ["email Markdown wouldn't spot", "me@localhost", [["me@localhost", "email"]], '<p><a href="mailto:me@localhost">me@localhost</a></p>'],
  ["touching strikethrough", "ab", [["a", "strikethrough"], ["b", "strikethrough"]], "<p><del>ab</del></p>"],
  ["unknown formatting is left as text", "hi @ada", [["@ada", "mention"]], "<p>hi @ada</p>"],
])("Telegram formatting: %s", (_, text, parts, expected) => {
  expect(html(text, parts.map(([part, type, extra]) => on(text, part, type, extra)))).toBe(expected);
});

test("hashtags become tags", () => {
  const text = "#Tea and #late_night@pluto # not";
  expect(hashtags(text, [on(text, "#Tea", "hashtag"), on(text, "#late_night@pluto", "hashtag")])).toBe("#Tea #late-night");
});

test("words and formatting always survive", () => {
  let seed = 7;
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const parts = ["a", "b", "cd", " ", "\n", '"', "!", ".", "[", "]", "\\", "👋", "*", "`", "~", "_", "# ", "<b>", "&amp;"];
  const tags: Record<string, string> = { bold: "strong", italic: "em", strikethrough: "del", code: "code", text_link: "a" };
  const shown = (page: string) => {
    const open: string[] = [];
    const out: string[] = [];
    for (const [token, closing, tag] of page.matchAll(/<(\/?)(\w+)[^>]*>|&#x3C;|&#x26;|[^]/g)) {
      if (closing) open.splice(open.lastIndexOf(tag), 1);
      else if (tag && tag !== "br") open.push(tag);
      else if (!tag && token.trim()) out.push(({ "&#x3C;": "<", "&#x26;": "&" }[token] ?? token) + open.filter((t) => t !== "p").sort());
    }
    return out;
  };
  for (let run = 0; run < 5000; run++) {
    const words = Array.from({ length: 2 + random(8) }, () => parts[random(parts.length)]);
    const text = words.join("");
    const at = (n: number) => words.slice(0, n).join("").length;
    const entities: Entity[] = [];
    for (let i = 0; i < 1 + random(5); i++) {
      const start = random(words.length);
      const offset = at(start);
      const e = { type: Object.keys(tags)[random(5)], offset, length: at(start + 1 + random(words.length - start)) - offset, url: "https://a.test" };
      const apart = (o: Entity) => o.offset + o.length <= e.offset || e.offset + e.length <= o.offset;
      const nested = (a: Entity, b: Entity) => a.type !== b.type && a.type !== "code" && a.offset <= b.offset && a.offset + a.length >= b.offset + b.length;
      if (entities.every((o) => apart(o) || nested(o, e) || (e.length > o.length && nested(e, o)))) entities.push(e);
    }
    const sent = text.split("").flatMap((c, i) => (c.trim() ? [c + entities.filter((e) => i >= e.offset && i < e.offset + e.length).map((e) => tags[e.type]).sort()] : []));
    expect({ text, entities, shown: shown(html(text, entities)) }).toEqual({ text, entities, shown: sent });
  }
});
