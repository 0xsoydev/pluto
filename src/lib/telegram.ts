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

function inline(e: Entity, s: string): [string, string] | null {
  if (e.type === "text_link" && e.url) return ["[", `](<${e.url.replace(/[<>\s]/g, encodeURIComponent)}>)`];
  if (e.type === "code") {
    const ticks = fence(s, 1);
    return ticks.length > 1 ? [`${ticks} `, ` ${ticks}`] : [ticks, ticks];
  }
  const mark = MARKS[e.type];
  return mark ? [mark, mark] : null;
}

export function toMarkdown(text: string, entities: Entity[] = []) {
  const open: string[] = Array(text.length + 1).fill("");
  const close: string[] = Array(text.length + 1).fill("");
  const within = (i: number, type: string) => entities.some((e) => e.type === type && i >= e.offset && i < e.offset + e.length);
  const isPunct = (i: number) => /[\p{P}\p{S}]/u.test(text[i] ?? "") || entities.some((e) => (e.type === "code" || e.type === "text_link") && (i === e.offset || i === e.offset + e.length - 1));
  const isWord = (i: number) => /\S/.test(text[i] ?? "") && !isPunct(i);
  const isBlock = (e: Entity) => Number(BLOCKS.includes(e.type));
  const sorted = [...entities].sort((a, b) => isBlock(b) - isBlock(a) || a.offset - b.offset || b.length - a.length);

  for (const e of sorted) {
    const end = e.offset + e.length;
    const part = text.slice(e.offset, end);
    if (e.type === "pre") {
      const ticks = fence(part, 3);
      open[e.offset] += `${e.offset && text[e.offset - 1] !== "\n" ? "\n" : ""}${ticks}${e.language?.replace(/[^\w+#-]/g, "") ?? ""}\n`;
      close[end] = `\n${ticks}${end < text.length && text[end] !== "\n" ? "\n" : ""}`;
    } else if (isBlock(e)) {
      for (const line of part.matchAll(/^/gm)) open[e.offset + line.index] += "> ";
      close[end] = "\n";
    } else {
      for (const line of part.matchAll(/\S(?:.*\S)?/g)) {
        const marks = inline(e, line[0]);
        if (!marks) break;
        const from = e.offset + line.index;
        const to = from + line[0].length;
        if (MARKS[e.type] && ((isPunct(from) && isWord(from - 1)) || (isPunct(to - 1) && isWord(to)))) continue;
        open[from] += marks[0];
        close[to] = marks[1] + close[to];
      }
    }
  }

  const breaks = (i: number) => text[i] === "\n" && text[i - 1] !== "\n" && text[i + 1] !== "\n" && !within(i, "pre");
  const escapes = (i: number) => /[[\]\\]/.test(text[i] ?? "") && within(i, "text_link") && !within(i, "code");
  let out = "";
  for (let i = 0; i <= text.length; i++) out += close[i] + open[i] + (breaks(i) ? "  " : "") + (escapes(i) ? "\\" : "") + (text[i] ?? "");
  return out.trim();
}

export const hashtags = (text: string, entities: Entity[] = []) =>
  entities
    .filter((e) => e.type === "hashtag")
    .map((e) => text.slice(e.offset, e.offset + e.length).split("@")[0].replaceAll("_", "-"))
    .join(" ");
