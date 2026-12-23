import { expect, test, type Page } from "@playwright/test";
import { signIn, telegram } from "./login";

const run = Date.now().toString(36);

test("Telegram is the only way in", async ({ page, request }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("main").getByRole("button")).toHaveText(["Continue with Telegram"]);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/passkey|password|email/i);

  const post = (path: string, data: object) => request.post(`/api/auth${path}`, { data, headers: { origin: "http://localhost:3100" } });
  expect((await post("/sign-up/email", { name: "x", email: "x@x.test", password: "password123" })).ok()).toBe(false);
  expect((await post("/sign-in/email", { email: "x@x.test", password: "password123" })).ok()).toBe(false);
  expect((await request.get("/api/auth/passkey/generate-register-options?context=x")).status()).toBe(404);
  expect((await post("/sign-in/social", { provider: "github" })).ok()).toBe(false);
  expect((await post("/sign-in/social", { provider: "telegram", idToken: { token: "a.b.c" } })).status()).toBe(400);
});

test("first login creates the account, later logins reuse it", async ({ browser }) => {
  const sub = `same-${run}`;
  const first = await signIn(browser, { sub, name: "Ada", preferred_username: `Ada_${run}` });
  await expect(first.page.getByLabel("Address")).toHaveValue(`ada-${run}`);
  await expect(first.page.getByLabel("Title")).toHaveValue("Ada");
  await first.page.getByRole("button", { name: "Create stream" }).click();
  await expect(first.page.getByLabel("Drop", { exact: true })).toBeVisible();

  const again = await signIn(browser, { sub, name: "Ada L.", preferred_username: "renamed" });
  await expect(again.page.getByLabel("Drop", { exact: true })).toBeVisible();
  const id = async (p: typeof first.page) => (await (await p.request.get("/api/auth/get-session")).json()).user;
  const [a, b] = [await id(first.page), await id(again.page)];
  expect(b.id).toBe(a.id);
  expect(b.name).toBe("Ada L.");

  for (const [path, data] of [["update-user", { name: "Hacked" }], ["link-social", { provider: "telegram", callbackURL: "/" }]] as const)
    expect((await first.page.request.post(`/api/auth/${path}`, { data, headers: { origin: "http://localhost:3100" } })).status()).toBe(404);

  const other = await signIn(browser, { sub: `other-${run}`, name: "Ada", preferred_username: `Ada_${run}` });
  expect((await id(other.page)).id).not.toBe(a.id);
});

test("odd Telegram profiles are cleaned up", async ({ browser }) => {
  const { page } = await signIn(browser, { sub: `odd-${run}`, name: `  ${"n".repeat(500)}`, picture: "javascript:alert(1)" });
  const { user } = await (await page.request.get("/api/auth/get-session")).json();
  expect(user.name).toBe("n".repeat(80));
  expect(user.image).toBeNull();
  const blank = await signIn(browser, { sub: `blank-${run}`, name: "   " });
  expect((await (await blank.page.request.get("/api/auth/get-session")).json()).user.name).toBe("Telegram user");
});

test("two first logins at once make one account", async ({ browser }) => {
  const person = { sub: `race-${run}`, name: "Racer" };
  const tabs = await Promise.all([browser.newPage(), browser.newPage()]);
  for (const t of tabs) {
    await t.goto("/sign-in");
    await t.getByRole("button", { name: "Continue with Telegram" }).click();
    await t.getByLabel("Person").fill(JSON.stringify(person));
  }
  await Promise.all(tabs.map((t) => t.getByRole("button", { name: "Allow" }).click()));
  await Promise.all(tabs.map((t) => t.waitForURL(/3100\/(dashboard|sign-in)/)));
  const user = async (p: Page) => (await (await p.request.get("/api/auth/get-session")).json())?.user.id;
  const ids = (await Promise.all(tabs.map(user))).filter(Boolean);
  expect(ids.length).toBeGreaterThan(0);
  const { page } = await signIn(browser, person);
  expect(new Set([...ids, await user(page)]).size).toBe(1);
});

for (const attack of ["forged", "expired", "nonce", "issuer", "audience", "no-token"])
  test(`rejects a bad login: ${attack}`, async ({ page }) => {
    await page.goto("/sign-in?next=/some-stream");
    await telegram(page, { sub: `bad-${attack}-${run}`, name: "Mallory" }, attack);
    await expect(page.getByRole("alert").filter({ hasText: "Telegram couldn't confirm it was you" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue with Telegram" })).toBeVisible();
    expect(new URL(page.url()).searchParams.get("next")).toBe("/some-stream");
    expect(await (await page.request.get("/api/auth/get-session")).json()).toBeNull();
  });

test("cancelling and replayed callbacks don't sign anyone in", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Continue with Telegram" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "You cancelled the Telegram login" })).toBeVisible();
  expect(await (await page.request.get("/api/auth/get-session")).json()).toBeNull();

  await page.goto("/api/auth/callback/telegram?code=x&state=made-up");
  await expect(page.getByRole("button", { name: "Continue with Telegram" })).toBeVisible();
  expect(await (await page.request.get("/api/auth/get-session")).json()).toBeNull();
});

test("the theme switch sweeps, and is instant with reduced motion", async ({ browser }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const page = await (await browser.newContext({ colorScheme: "light", reducedMotion })).newPage();
    await page.goto("/sign-in");
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const w = window as unknown as { swept: boolean };
      w.swept = false;
      new MutationObserver(() => (w.swept ||= document.documentElement.hasAttribute("data-sweep"))).observe(document.documentElement, { attributes: true });
    });
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { swept: boolean }).swept)).toBe(reducedMotion === "no-preference");
  }
});
