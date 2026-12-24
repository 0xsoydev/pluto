import { createHash } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { signIn } from "./login";

const run = Date.now();
const slug = `bot-${run.toString(36)}`;
const id = run;
const secret = createHash("sha256").update("4242:stand-in-bot-token").digest("hex");

const send = (request: APIRequestContext, data: unknown, token: string | null = secret) =>
  request.post("/api/telegram", { data, headers: token === null ? {} : { "x-telegram-bot-api-secret-token": token } });
const msg = (message_id: number, text: string, more = {}) => ({ message_id, date: 0, from: { id }, chat: { id, type: "private" }, text, ...more });

test("posting from Telegram", async ({ browser, request }) => {
  const drops = async () => (await (await request.get(`/${slug}/feed.json`)).json()).items as { id: string; content_html: string; tags?: string[]; date_modified?: string }[];

  await signIn(browser, { sub: `sub-${slug}`, name: "Ada" });
  await test.step("strangers, and accounts from before the bot, are told to sign in", async () => {
    const stranger = await (await send(request, { message: msg(1, "hi") })).json();
    expect(stranger).toMatchObject({ method: "sendMessage", chat_id: id });
    expect(stranger.text).toContain("/sign-in");
  });

  const { page } = await signIn(browser, { sub: `sub-${slug}`, id: String(id), name: "Ada" });
  expect((await (await send(request, { message: msg(2, "hi") })).json()).text).toContain("/dashboard");
  await page.getByLabel("Address").fill(slug);
  await page.getByRole("button", { name: "Create stream" }).click();
  await expect(page.getByPlaceholder("What's on your mind? Markdown works.")).toBeVisible();
  expect(await (await page.request.get("/api/auth/get-session")).text()).not.toContain(String(id));

  await test.step("only Telegram can call it", async () => {
    for (const token of [null, "", "wrong", "4242:stand-in-bot-token"]) expect((await send(request, { message: msg(3, "forged") }, token)).status()).toBe(404);
    expect(await drops()).toHaveLength(0);
  });

  await test.step("a message becomes one drop, even when delivered twice", async () => {
    const update = { message: msg(10, "Tea is ready #Tea", { entities: [{ type: "bold", offset: 0, length: 3 }, { type: "hashtag", offset: 13, length: 4 }] }) };
    const replies = await Promise.all([send(request, update), send(request, update), send(request, update)]);
    expect(replies.map((r) => r.status())).toEqual([200, 200, 200]);
    const texts = (await Promise.all(replies.map((r) => r.text()))).filter(Boolean);
    expect(texts).toHaveLength(1);
    const [d, ...rest] = await drops();
    expect(rest).toHaveLength(0);
    expect(d.content_html).toContain("<strong>Tea</strong> is ready");
    expect(d.tags).toEqual(["tea"]);
    const link = JSON.parse(texts[0]).text.match(/https?:\S+/)[0];
    expect((await request.get(new URL(link).pathname)).status()).toBe(200);
  });

  await test.step("edits update the drop, old edits don't", async () => {
    const at = Math.floor(Date.now() / 1000);
    const edit = (text: string, edit_date?: number) => send(request, { edited_message: msg(10, text, { edit_date }) });
    expect((await edit("Coffee instead", at + 10)).status()).toBe(200);
    expect((await drops())[0].content_html).toContain("Coffee instead");
    await edit("Stale edit", at + 5);
    expect((await edit("No edit date")).status()).toBe(200);
    expect((await drops())[0].content_html).toContain("Coffee instead");
    const { date_modified } = (await drops())[0];
    await edit("Coffee instead", at + 20);
    expect((await drops())[0].date_modified).toBe(date_modified);
    expect((await drops())[0].tags ?? []).toEqual([]);
    await edit("# 2*3*4 <b> ![](x)", at + 30);
    expect((await drops())[0].content_html).toBe("<p># 2*3*4 &#x3C;b> ![](x)</p>");
  });

  await test.step("groups, commands, media and empty updates never post", async () => {
    const quiet = [
      { message: msg(20, "group talk", { chat: { id: -5, type: "supergroup" } }) },
      { channel_post: msg(21, "channel talk") },
      { edited_message: msg(22, "", { text: undefined, location: {} }) },
      { message: msg(26, "no sender", { from: undefined }) },
      { edited_message: msg(999, "never sent", { edit_date: 2_000_000_000 }) },
      {},
    ];
    for (const u of quiet) {
      const r = await send(request, u);
      expect([r.status(), await r.text()]).toEqual([200, ""]);
    }
    const start = await send(request, { message: msg(23, "/start", { entities: [{ type: "bot_command", offset: 0, length: 6 }] }) });
    expect((await start.json()).text).toContain(slug);
    const photo = await send(request, { message: msg(24, "", { text: undefined, photo: [{}], caption: "look" }) });
    expect((await photo.json()).text).toContain("only post text");
    const long = await send(request, { message: msg(25, "a".repeat(10_001)) });
    expect((await long.json()).text).toContain("up to 10,000 characters");
    expect(await drops()).toHaveLength(1);
  });

  await test.step("someone else's message id can't touch this stream", async () => {
    const other = id + 1;
    const bea = await signIn(browser, { sub: `sub-b-${slug}`, id: other, name: "Bea" });
    await bea.page.getByLabel("Address").fill(`${slug}-b`);
    await bea.page.getByRole("button", { name: "Create stream" }).click();
    await expect(bea.page.getByPlaceholder("What's on your mind? Markdown works.")).toBeVisible();
    const from = { from: { id: other }, chat: { id: other, type: "private" } };
    await send(request, { edited_message: msg(10, "Hijacked", { ...from, edit_date: 2_000_000_000 }) });
    expect((await (await send(request, { message: msg(10, "Bea's own", from) })).json()).text).toContain(`${slug}-b/d/`);
    expect((await drops()).map((d) => d.content_html).join()).not.toMatch(/Hijacked|Bea/);
  });

  await test.step("private streams stay private", async () => {
    await page.goto("/dashboard/settings");
    await expect(page.getByRole("link", { name: "Open the bot" })).toHaveAttribute("href", "https://t.me/plut0x_bot");
    await page.screenshot({ path: "test-results/bot-settings.png", fullPage: true });
    await page.getByRole("radio", { name: "Only me" }).click();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Settings saved").first()).toBeVisible();
    const link = (await (await send(request, { message: msg(30, "Secret") })).json()).text.match(/https?:\S+/)[0];
    expect((await request.get(new URL(link).pathname)).status()).toBe(404);
    await page.goto(new URL(link).pathname);
    await expect(page.locator(".drop", { hasText: "Secret" })).toBeVisible();
  });
});
