import { sql } from "drizzle-orm";
import { index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";
import type { ThemeTokens } from "@/lib/theme";

export * from "./auth-schema";

export const visibility = pgEnum("visibility", ["public", "unlisted", "followers", "private"]);
export const followStatus = pgEnum("follow_status", ["pending", "approved"]);

export const stream = pgTable("stream", {
  id: uuid().primaryKey().defaultRandom(),
  ownerId: text()
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  slug: text().notNull().unique(),
  title: text().notNull(),
  about: text().notNull().default(""),
  visibility: visibility().notNull().default("public"),
  theme: jsonb().$type<ThemeTokens>().notNull(),
  cssRaw: text().notNull().default(""),
  cssCompiled: text().notNull().default(""),
  cssVersion: integer().notNull().default(0),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const slugRedirect = pgTable("slug_redirect", {
  slug: text().primaryKey(),
  streamId: uuid()
    .notNull()
    .references(() => stream.id, { onDelete: "cascade" }),
});

export const drop = pgTable(
  "drop",
  {
    id: uuid().primaryKey().defaultRandom(),
    streamId: uuid()
      .notNull()
      .references(() => stream.id, { onDelete: "cascade" }),
    body: text().notNull(),
    tags: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    telegramMessageId: integer(),
    createdAt: timestamp({ withTimezone: true, precision: 3 }).notNull().defaultNow(),
    editedAt: timestamp({ withTimezone: true, precision: 3 }),
  },
  (t) => [index().on(t.streamId, t.createdAt.desc(), t.id.desc()), unique().on(t.streamId, t.telegramMessageId)],
);

export const follow = pgTable(
  "follow",
  {
    streamId: uuid()
      .notNull()
      .references(() => stream.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: followStatus().notNull(),
    feedTokenHash: text().unique(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.streamId, t.userId] }), index().on(t.userId)],
);

export const block = pgTable(
  "block",
  {
    streamId: uuid()
      .notNull()
      .references(() => stream.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.streamId, t.userId] })],
);

export type Stream = typeof stream.$inferSelect;
export type Drop = typeof drop.$inferSelect;
export type Visibility = Stream["visibility"];
