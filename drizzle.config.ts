import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "./.pglite";
if (process.env.VERCEL && !url.startsWith("postgres")) throw new Error("DATABASE_URL is missing. Add a Neon Postgres database to the Vercel project.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  ...(url.startsWith("postgres") ? { dbCredentials: { url } } : { driver: "pglite", dbCredentials: { url } }),
});
