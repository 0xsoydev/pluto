import type { Paragraph, PhrasingContent, Root, RootContent } from "mdast";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import { unified } from "unified";

export type Entity = { type: string; offset: number; length: number; url?: string; language?: string };

type Message = {
  message_id: number;
  edit_date?: number;
  from?: { id: number };
  chat: { id: number; type: string };
  text?: string;
  entities?: Entity[];
};

export type Update = { message?: Message; edited_message?: Message };

const NODES: Record<string, string> = {
  blockquote: "blockquote",
  expandable_blockquote: "blockquote",
  text_link: "link",
  url: "link",
  email: "link",
  bold: "strong",
  italic: "emphasis",
  strikethrough: "delete",
  code: "inlineCode",
  pre: "code",
};
const OUTERMOST = Object.values(NODES);

type Span = { node: string; url?: string; lang?: string; from: number; to: number };

function clip(text: string, spans: Span[], from: number, to: number) {
  return spans
    .map((s) => {
      const span = { ...s, from: Math.max(s.from, from), to: Math.min(s.to, to) };
      if (s.node === "code" || s.node === "blockquote") return span;
      while (span.from < span.to && !text[span.from].trim()) span.from++;
      while (span.to > span.from && !text[span.to - 1].trim()) span.to--;
      return span;
    })
    .filter((s) => s.to > s.from)
    .sort((a, b) => a.from - b.from || b.to - a.to || OUTERMOST.indexOf(a.node) - OUTERMOST.indexOf(b.node));
}

const lines = (type: "text" | "inlineCode", value: string) =>
  value.split(/[^\S\n]*\n[^\S\n]*/).flatMap((line, i): PhrasingContent[] => [...(i ? [{ type: "break" } as const] : []), { type, value: line }]);

function inline(text: string, spans: Span[], from: number, to: number): PhrasingContent[] {
  const [first, ...rest] = clip(text, spans, from, to);
  if (!first) return lines("text", text.slice(from, to));
  const { node, url } = first;
  const inner = rest.filter((s) => s.node !== node);
  for (;;) {
    const next = rest.find((s) => s.from >= first.to);
    if (next?.from !== first.to || next.node !== node || next.url !== url) break;
    first.to = next.to;
  }
  return [
    ...lines("text", text.slice(from, first.from)),
    ...(node === "inlineCode" ? lines(node, text.slice(first.from, first.to)) : [{ type: node, url, children: inline(text, inner, first.from, first.to) } as PhrasingContent]),
    ...inline(text, rest, first.to, to),
  ];
}

function blocks(text: string, spans: Span[], from: number, to: number): RootContent[] {
  const inside = clip(text, spans, from, to);
  const block = inside.find((s) => s.node === "blockquote" || s.node === "code");
  if (!block)
    return [...text.slice(from, to).matchAll(/(?:[^\n]*\S[^\n]*(?:\n|$))+/g)].map(({ 0: part, index }): Paragraph => {
      const start = from + index + part.length - part.trimStart().length;
      return { type: "paragraph", children: inline(text, inside, start, start + part.trim().length) };
    });
  const rest = inside.filter((s) => s !== block);
  return [
    ...blocks(text, rest, from, block.from),
    block.node === "code"
      ? { type: "code", lang: block.lang, value: text.slice(block.from, block.to) }
      : ({ type: "blockquote", children: blocks(text, rest, block.from, block.to) } as RootContent),
    ...blocks(text, rest, block.to, to),
  ];
}

const writer = unified().use(remarkGfm).use(remarkStringify);

function address(e: Entity, part: string) {
  if (e.type === "email") return `mailto:${part}`;
  return e.type === "url" ? (/^[a-z][a-z\d+.-]*:\/\//i.test(part) ? part : `https://${part}`) : e.url;
}

export function toMarkdown(text: string, entities: Entity[] = []) {
  const spans = entities
    .filter((e) => NODES[e.type])
    .map((e): Span => ({ node: NODES[e.type], url: address(e, text.slice(e.offset, e.offset + e.length)), lang: e.language, from: e.offset, to: e.offset + e.length }));
  const root: Root = { type: "root", children: blocks(text, spans, 0, text.length) };
  return writer.stringify(root).trim();
}

export const hashtags = (text: string, entities: Entity[] = []) =>
  entities
    .filter((e) => e.type === "hashtag")
    .map((e) => text.slice(e.offset, e.offset + e.length).split("@")[0].replaceAll("_", "-"))
    .join(" ");
