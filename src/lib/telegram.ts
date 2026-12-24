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

const MARKS: Record<string, string> = { bold: "**", italic: "*", strikethrough: "~~" };
const BLOCKS = ["pre", "blockquote", "expandable_blockquote"];

const fence = (s: string, min: number) => "`".repeat(Math.max(min, ...Array.from(s.matchAll(/`+/g), ([run]) => run.length + 1)));

type Span = { type: string; url?: string; from: number; to: number };

function inlineSpans(text: string, entities: Entity[]) {
  const joined: Entity[] = [];
  for (const e of entities.filter((e) => MARKS[e.type] || e.type === "code" || (e.type === "text_link" && e.url)).sort((a, b) => a.offset - b.offset)) {
    const touching = e.type !== "text_link" && joined.find((j) => j.type === e.type && j.offset + j.length >= e.offset);
    if (touching) touching.length = Math.max(touching.length, e.offset + e.length - touching.offset);
    else joined.push({ ...e });
  }

  const spans: Span[] = [];
  const lines = joined.flatMap((e) =>
    [...text.slice(e.offset, e.offset + e.length).matchAll(/\S(?:.*\S)?/g)].map((line) => ({ type: e.type, url: e.url, from: e.offset + line.index, to: e.offset + line.index + line[0].length })),
  );
  for (const span of lines.sort((a, b) => a.from - b.from || b.to - a.to)) {
    if (spans.some((o) => o.type === "code" && o.to > span.from)) continue;
    spans.push({ ...span, to: Math.min(span.to, ...spans.filter((o) => o.to > span.from).map((o) => o.to)) });
  }

  const isPunct = (i: number) => /[\p{P}\p{S}]/u.test(text[i] ?? "");
  const isWord = (i: number) => /\S/.test(text[i] ?? "") && !isPunct(i);
  return spans.filter((s, n) => {
    if (!MARKS[s.type]) return true;
    const inner = spans.slice(n + 1).filter((o) => MARKS[o.type]?.[0] !== MARKS[s.type][0]);
    const opens = !isWord(s.from - 1) || !(isPunct(s.from) || inner.some((o) => o.from === s.from));
    const closes = !isWord(s.to) || !(isPunct(s.to - 1) || inner.some((o) => o.to === s.to));
    return opens && closes;
  });
}

function marksOf({ type, url = "" }: Span, s: string): [string, string] {
  if (type === "text_link") return ["[", `](<${url.replace(/[<>\s\\]/g, encodeURIComponent)}>)`];
  if (type !== "code") return [MARKS[type], MARKS[type]];
  const ticks = fence(s, 1);
  return ticks.length > 1 ? [`${ticks} `, ` ${ticks}`] : [ticks, ticks];
}

export function toMarkdown(text: string, entities: Entity[] = []) {
  const open: string[] = Array(text.length + 2).fill("");
  const close: string[] = Array(text.length + 2).fill("");

  for (const e of entities.filter((e) => BLOCKS.includes(e.type))) {
    const end = e.offset + e.length;
    const part = text.slice(e.offset, end);
    if (e.type === "pre") {
      const ticks = fence(part, 3);
      open[e.offset] += `${e.offset && text[e.offset - 1] !== "\n" ? "\n" : ""}${ticks}${e.language?.replace(/[^\w+#-]/g, "") ?? ""}\n`;
      close[end] = `\n${ticks}${end < text.length && text[end] !== "\n" ? "\n" : ""}`;
    } else {
      for (const line of part.matchAll(/^/gm)) open[e.offset + line.index] += "> ";
      close[end] = "\n";
    }
  }
  const spans = inlineSpans(text, entities);
  for (const span of spans) {
    const [before, after] = marksOf(span, text.slice(span.from, span.to));
    open[span.from] += before;
    close[span.to] = after + close[span.to];
  }

  const within = (i: number, type: string) => entities.some((e) => e.type === type && i >= e.offset && i < e.offset + e.length);
  const breaks = (i: number) => text[i] === "\n" && text[i - 1] !== "\n" && text[i + 1] !== "\n" && !within(i, "pre");
  const escapes = (i: number) => {
    const c = text[i] ?? "";
    if (!/[[\]\\!*~`]/.test(c) || within(i, "pre") || spans.some((s) => s.type === "code" && i >= s.from && i < s.to)) return false;
    if (within(i, "text_link") && /[[\]\\]/.test(c)) return true;
    if (text.slice(0, i).match(/\\*$/)![0].length % 2) return false;
    const next = close[i + 1] + open[i + 1];
    return c === "\\" ? !!next : c === "!" ? next[0] === "[" : /[*~`]/.test(c) && (next[0] === c || (close[i] + open[i]).at(-1) === c);
  };
  let out = "";
  for (let i = 0; i <= text.length; i++) out += close[i] + open[i] + (breaks(i) ? "  " : "") + (escapes(i) ? "\\" : "") + (text[i] ?? "");
  return out.trim();
}

export const hashtags = (text: string, entities: Entity[] = []) =>
  entities
    .filter((e) => e.type === "hashtag")
    .map((e) => text.slice(e.offset, e.offset + e.length).split("@")[0].replaceAll("_", "-"))
    .join(" ");
