import { and, eq, isNull, lte, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { drop, stream, user } from "@/db/schema";
import { parseDrop } from "@/lib/drop";
import { hashToken } from "@/lib/hash";
import { hashtags, toMarkdown, type Update } from "@/lib/telegram";

const { TELEGRAM_BOT_TOKEN, BETTER_AUTH_URL: site } = process.env;

export async function POST(req: Request) {
  const secret = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!TELEGRAM_BOT_TOKEN || hashToken(secret) !== hashToken(hashToken(TELEGRAM_BOT_TOKEN))) return new Response("Not found", { status: 404 });

  const { message, edited_message: edited }: Update = await req.json();
  const m = message ?? edited;
  if (!m?.from || m.chat.type !== "private" || (edited && !m.text)) return new Response();
  const reply = (text: string) => Response.json({ method: "sendMessage", chat_id: m.chat.id, text, link_preview_options: { is_disabled: true } });

  const [owner] = await db
    .select({ stream })
    .from(user)
    .leftJoin(stream, eq(stream.ownerId, user.id))
    .where(eq(user.telegramId, String(m.from.id)))
    .limit(1);
  if (!owner) return reply(`Sign in at ${site}/sign-in with this Telegram account, then message me again. Already signed in? Sign out and back in once.`);
  const s = owner.stream;
  if (!s) return reply(`Create your stream at ${site}/dashboard, then message me again.`);
  if (m.entities?.some((e) => e.type === "bot_command" && e.offset === 0))
    return reply(`Send me text and I'll post it to ${site}/${s.slug}. Markdown works too. Edit your message to update the drop, and add #tags to tag it.`);
  if (!m.text) return reply("I can only post text for now.");

  const d = parseDrop(toMarkdown(m.text, m.entities), hashtags(m.text, m.entities));
  if ("error" in d) return reply(`${d.error}.`);

  if (edited) {
    if (!m.edit_date) return new Response();
    const editedAt = new Date(m.edit_date * 1000);
    await db
      .update(drop)
      .set({ ...d, editedAt })
      .where(and(eq(drop.streamId, s.id), eq(drop.telegramMessageId, m.message_id), ne(drop.body, d.body), or(isNull(drop.editedAt), lte(drop.editedAt, editedAt))));
    return new Response();
  }

  const [posted] = await db
    .insert(drop)
    .values({ streamId: s.id, telegramMessageId: m.message_id, ...d })
    .onConflictDoNothing()
    .returning({ id: drop.id });
  return posted ? reply(`Posted: ${site}/${s.slug}/d/${posted.id}`) : new Response();
}
