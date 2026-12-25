# pluto

A stream of short posts ("drops") on a page you style yourself, read by the people you choose.

- **Visibility per stream:** public, unlisted, followers (approved requests only), or only me.
- **Followers:** approve, decline, remove or block. Each approved follower of a followers-only stream gets their own private RSS link, stored hashed. The link stops working the moment they unfollow or are removed.
- **Custom CSS:** theme tokens without code, or raw CSS. CSS is parsed against an allowlist (no `url()`, `@import`, `@font-face`, escapes), served as its own file and confined with `@layer` + `@scope (.stream)` + `contain: paint`.
- **Feeds:** RSS 2.0 and JSON Feed 1.1, with item links that resolve and cursor pagination.
- **Export:** every drop as JSON or Markdown.
- **Sign-in:** one "Continue with Telegram" button. New people get an account, returning people are logged in.

## Develop

```sh
bun install
cp .env.example .env.local   # BETTER_AUTH_SECRET: openssl rand -base64 32
bun run db:migrate           # local Postgres in ./.pglite (PGlite), no server needed
bun run dev
```

Checks: `bun run test`, `bun run typecheck`, `bun run lint`, `bun run e2e` (`bunx playwright install chromium` once).

Tests run against a stand-in for Telegram (`e2e/telegram.ts`), so they need no keys. Stop `bun run dev` first: Next allows one dev server per project.

## Telegram login

In @BotFather's mini app, open your bot, then **Login Widget**, switch to OpenID Connect, and add the Redirect URI `<BETTER_AUTH_URL>/api/auth/callback/telegram`. It must be `https`. Copy the Client ID and Client Secret into the environment.

## Telegram bot

Text sent to the bot in a private chat becomes a drop on the sender's stream. Editing the message edits the drop, and hashtags become tags. Posts look as they do in Telegram: its formatting is kept, and typed symbols such as `*` stay as typed. Set `TELEGRAM_BOT_TOKEN` (the API token from @BotFather, same bot as the login) and production deploys connect the bot to `<BETTER_AUTH_URL>/api/telegram`. The bot recognises people by an ID saved when they sign in.

## Deploy (Vercel)

1. Add Neon Postgres from the Vercel Marketplace (sets `DATABASE_URL`).
2. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (the production origin), `TELEGRAM_CLIENT_ID`, `TELEGRAM_CLIENT_SECRET` and `TELEGRAM_BOT_TOKEN`.
3. Deploy. Production builds apply the database migrations first and connect the bot last (`vercel.json`).

Bun is the package manager and test runner. Next runs on Node: under `bun --bun next dev`, Turbopack can't resolve the PGlite external module.

## Credits

Pluto photo: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute ([PIA20473](https://photojournal.jpl.nasa.gov/catalog/PIA20473), edited: `day.webp` has a recoloured sky, `night.webp` is darkened with a glow added along the horizon). Glass components: [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass), MIT.
