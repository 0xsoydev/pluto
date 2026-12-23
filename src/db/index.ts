import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as pglite } from "drizzle-orm/pglite";
import { drizzle as postgres } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const building = process.env.NEXT_PHASE === "phase-production-build";
if (process.env.VERCEL && !building && !process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. Add a Neon Postgres database to the Vercel project.");

const url = building ? "memory://" : (process.env.DATABASE_URL ?? "./.pglite");
const g = globalThis as unknown as { db?: Db };

export const db: Db =
  g.db ??
  (url.startsWith("postgres")
    ? postgres({ connection: { url, prepare: false }, schema, casing: "snake_case" })
    : pglite({ client: new PGlite(url), schema, casing: "snake_case" }));

g.db = db;
