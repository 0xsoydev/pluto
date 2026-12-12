# pluto

A stream of short posts ("drops") on a page you style yourself, read by the people you choose.

- **Visibility per stream:** public, unlisted, followers (approved requests only), or only me.
- **Followers:** approve, decline, remove or block. Each approved follower of a followers-only stream gets their own private RSS link, stored hashed. The link stops working the moment they unfollow or are removed.
- **Custom CSS:** theme tokens without code, or raw CSS. CSS is parsed against an allowlist (no `url()`, `@import`, `@font-face`, escapes), served as its own file and confined with `@layer` + `@scope (.stream)` + `contain: paint`.
- **Feeds:** RSS 2.0 and JSON Feed 1.1, with item links that resolve and cursor pagination.
- **Export:** every drop as JSON or Markdown.
- **Sign-in:** passkeys, plus GitHub/Google when configured. No passwords.

## Develop

```sh
bun install
cp .env.example .env.local   # set BETTER_AUTH_SECRET: openssl rand -base64 32
bun run db:migrate           # local Postgres in ./.pglite (PGlite), no server needed
bun run dev
```

Checks: `bun run test`, `bun run typecheck`, `bun run lint`, `bun run e2e` (`bunx playwright install chromium` once).

## Deploy (Vercel)

1. Add Neon Postgres from the Vercel Marketplace (sets `DATABASE_URL`).
2. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (the production origin), and optionally `GITHUB_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET`.
3. Run `DATABASE_URL=... bun run db:migrate` once per schema change.

Bun is the package manager and test runner. Next runs on Node: under `bun --bun next dev`, Turbopack can't resolve the PGlite external module.
