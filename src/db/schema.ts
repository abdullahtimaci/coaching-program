// Portal database (Neon Postgres). Worksheet answers will live here, never in GoHighLevel.
// Clerk is the source of truth for sign-in and role; `users` mirrors Clerk users so
// portal data (clients, worksheets, licenses) can reference them.
import { jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { Answers } from "@/lib/worksheet";

export const userRole = pgEnum("user_role", ["coach", "client", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  role: userRole("role").notNull().default("client"),
  name: text("name"),
  email: text("email"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const worksheetStatus = pgEnum("worksheet_status", ["todo", "active", "done"]);

/**
 * A client's answers to one Client Toolkit worksheet. Answers (including Rencya:
 * sex, money, children) stay in this database. Only `status` may be shared with GHL.
 * Keyed by Clerk user ID so saving works even before the user-sync webhook has run.
 */
export const worksheetAnswers = pgTable(
  "worksheet_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clerkUserId: text("clerk_user_id").notNull(),
    toolId: text("tool_id").notNull(),
    answers: jsonb("answers").$type<Answers>().notNull(),
    status: worksheetStatus("status").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("worksheet_answers_user_tool").on(t.clerkUserId, t.toolId)],
);
