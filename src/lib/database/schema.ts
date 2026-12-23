import { defineRelations, sql } from "drizzle-orm";
import { customType, index, integer, primaryKey, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Timestamps are UTC ISO 8601 text with milliseconds, the format of `Date.prototype.toISOString`, so they sort and
// compare as text. The app reads and writes them as `Date` objects, and raw SQL writes the same format with `now`.
export const now = sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;

const timestamp = customType<{ data: Date; driverData: string }>({
  dataType: () => "text",
  toDriver: (value) => new Date(value).toISOString(),
  fromDriver: (value) => new Date(value),
});

// ─── Better Auth: User ───
export const user = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).default(false).notNull(),
  image: text("image"),
  description: text("description"),
  points: real("points").default(0).notNull(),
  monthlyBudget: real("monthly_budget"),
  createdAt: timestamp("created_at").default(now).notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull(),
});

// ─── Better Auth: Session ───
export const session = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").default(now).notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

// ─── Better Auth: Account ───
export const account = sqliteTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").default(now).notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

// ─── Better Auth: Verification ───
export const verification = sqliteTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").default(now).notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

// ─── Posts ───
export const post = sqliteTable("posts", {
  id: text("id")
    .primaryKey()
    .$default(() => crypto.randomUUID()),
  content: text("content").notNull(),
  mediaUrl: text("media_url"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").default(now).notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull(),
});

// ─── Expenses ───
export const expense = sqliteTable("expenses", {
  id: text("id")
    .primaryKey()
    .$default(() => crypto.randomUUID()),
  name: text("name").notNull(),
  description: text("description"),
  date: timestamp("date").notNull(),
  cost: real("cost").notNull(),
  quantity: real("quantity").notNull(),
  tags: text("tags", { mode: "json" }).$type<string[]>().default([]).notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").default(now).notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull(),
});

// ─── Awards ───
// The points a user earned from a lesson. The primary key allows one award for each lesson a day.
export const award = sqliteTable(
  "awards",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    awardedOn: text("awarded_on").notNull(),
    points: real("points").notNull(),
    createdAt: timestamp("created_at").default(now).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId, table.awardedOn] })],
);

// ─── Relations ───
export const relations = defineRelations({ user, session, account, verification, post, expense }, (r) => ({
  user: {
    sessions: r.many.session(),
    accounts: r.many.account(),
    posts: r.many.post(),
    expenses: r.many.expense(),
  },
  session: {
    user: r.one.user({ from: r.session.userId, to: r.user.id, optional: false }),
  },
  account: {
    user: r.one.user({ from: r.account.userId, to: r.user.id, optional: false }),
  },
  post: {
    user: r.one.user({ from: r.post.userId, to: r.user.id, optional: false }),
  },
  expense: {
    user: r.one.user({ from: r.expense.userId, to: r.user.id, optional: false }),
  },
}));
