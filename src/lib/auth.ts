import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { db } from "@/db";
import * as schema from "@/db/schema";

const env = process.env;

const social = {
  ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
    ? { github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET } }
    : {}),
  ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
    : {}),
};

export const socialProviders = Object.keys(social) as ("github" | "google")[];

export const auth = betterAuth({
  appName: "pluto",
  database: drizzleAdapter(db, { provider: "pg", schema }),
  socialProviders: social,
  plugins: [
    passkey({
      rpName: "pluto",
      registration: {
        requireSession: false,
        resolveUser: ({ context }) => {
          const name = context?.trim() ?? "";
          if (name.length < 1 || name.length > 50) throw new APIError("BAD_REQUEST", { message: "Name must be 1–50 characters" });
          return { id: crypto.randomUUID(), name };
        },
        afterVerification: async ({ ctx, user }) => {
          if (await ctx.context.internalAdapter.findUserById(user.id)) return;
          const created = await ctx.context.internalAdapter.createUser({
            name: user.name,
            email: `${user.id}@passkey.invalid`,
            emailVerified: false,
          }, { method: "passkey" });
          return { userId: created.id };
        },
      },
    }),
    nextCookies(),
  ],
});
