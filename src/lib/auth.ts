import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { decodeJwt } from "jose";
import { db } from "@/db";
import * as schema from "@/db/schema";

const { TELEGRAM_CLIENT_ID, TELEGRAM_CLIENT_SECRET, TELEGRAM_OIDC_URL = "https://oauth.telegram.org" } = process.env;

export const telegramReady = !!(TELEGRAM_CLIENT_ID && TELEGRAM_CLIENT_SECRET);

type TelegramClaims = { sub?: string; id?: string | number; name?: string; preferred_username?: string; picture?: string };

export const auth = betterAuth({
  appName: "pluto",
  database: drizzleAdapter(db, { provider: "pg", schema }),
  user: { additionalFields: { username: { type: "string", required: false }, telegramId: { type: "string", required: false, returned: false } } },
  account: { accountLinking: { enabled: false } },
  onAPIError: { errorURL: "/sign-in" },
  disabledPaths: ["/update-user", "/link-social"],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/social" && ctx.body?.idToken) throw new APIError("BAD_REQUEST", { message: "Sign in through Telegram" });
    }),
  },
  plugins: [
    ...(telegramReady
      ? [
          genericOAuth({
            config: [
              {
                providerId: "telegram",
                name: "Telegram",
                discoveryUrl: `${TELEGRAM_OIDC_URL}/.well-known/openid-configuration`,
                clientId: TELEGRAM_CLIENT_ID!,
                clientSecret: TELEGRAM_CLIENT_SECRET,
                authentication: "basic",
                scopes: ["openid", "profile"],
                requireIdTokenVerification: true,
                overrideUserInfo: true,
                getUserInfo: async ({ idToken }) => {
                  if (!idToken) return null;
                  const { sub, id, name, preferred_username, picture } = decodeJwt<TelegramClaims>(idToken);
                  if (!sub) return null;
                  return {
                    id: sub,
                    sub,
                    name: (name?.trim() || preferred_username || "Telegram user").slice(0, 80),
                    image: picture?.startsWith("https://") ? picture : undefined,
                    email: `${sub}@telegram.placeholder.invalid`,
                    emailVerified: false,
                    username: preferred_username ?? null,
                    telegramId: id ? String(id) : undefined,
                  };
                },
                mapProfileToUser: (p) => ({ username: p.username, telegramId: p.telegramId }),
              },
            ],
          }),
        ]
      : []),
    nextCookies(),
  ],
});
