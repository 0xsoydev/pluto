import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as pglite } from "drizzle-orm/pglite";
import { drizzle as postgres } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const url = process.env.DATABASE_URL ?? "./.pglite";
const g = globalThis as unknown as { db?: Db };

export const db: Db =
  g.db ??
  (url.startsWith("postgres")
    ? postgres(url, { schema, casing: "snake_case" })
    : pglite({ client: new PGlite(url), schema, casing: "snake_case" }));

g.db = db;
