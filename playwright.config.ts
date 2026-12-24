import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  workers: 1,
  use: { baseURL, ...devices["Desktop Chrome"] },
  webServer: [
    { command: "bun e2e/telegram.ts", url: "http://localhost:3199/jwks" },
    {
      command: "rm -rf .pglite-e2e && bun run db:migrate && bun run dev -p 3100",
      url: baseURL,
      timeout: 120_000,
      env: {
        DATABASE_URL: "./.pglite-e2e",
        BETTER_AUTH_URL: baseURL,
        BETTER_AUTH_SECRET: "e2e-only-secret-e2e-only-secret-0000",
        TELEGRAM_CLIENT_ID: "4242",
        TELEGRAM_CLIENT_SECRET: "stand-in-secret",
        TELEGRAM_BOT_TOKEN: "4242:stand-in-bot-token",
        TELEGRAM_OIDC_URL: "http://localhost:3199",
      },
    },
  ],
});
