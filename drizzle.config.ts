import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "./.pglite";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  ...(url.startsWith("postgres") ? { dbCredentials: { url } } : { driver: "pglite", dbCredentials: { url } }),
});
