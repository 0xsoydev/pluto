import { hashToken } from "@/lib/hash";

const { TELEGRAM_BOT_TOKEN: token, BETTER_AUTH_URL: site } = process.env;

if (!token) console.log("TELEGRAM_BOT_TOKEN is missing, so the bot isn't connected.");
else {
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: `${site}/api/telegram`, secret_token: hashToken(token), allowed_updates: ["message", "edited_message"] }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  const { ok, description } = res ? await res.json() : { ok: false, description: "no answer" };
  if (!ok) throw new Error(`Telegram didn't connect the bot: ${description}`);
  console.log(`Bot connected to ${site}`);
}
