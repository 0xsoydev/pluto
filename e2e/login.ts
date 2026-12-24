import type { Browser, Page } from "@playwright/test";

export type Person = { sub: string; id?: number | string; name: string; preferred_username?: string; picture?: string };

export async function telegram(page: Page, person: Person, attack = "") {
  await page.getByRole("button", { name: "Continue with Telegram" }).click();
  await page.getByLabel("Person").fill(JSON.stringify(person));
  await page.getByLabel("Attack").fill(attack);
  await page.getByRole("button", { name: "Allow" }).click();
}

export async function signIn(browser: Browser, person: Person) {
  const page = await (await browser.newContext()).newPage();
  const csp: string[] = [];
  page.on("console", (m) => /Content Security Policy|Refused to/i.test(m.text()) && csp.push(m.text()));
  await page.goto("/sign-in");
  await telegram(page, person);
  await page.waitForURL("**/dashboard");
  return { page, csp };
}
