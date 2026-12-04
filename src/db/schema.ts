// Portal database (Neon Postgres). Worksheet answers will live here, never in GoHighLevel.
// Clerk is the source of truth for sign-in and role; `users` mirrors Clerk users so
// portal data (clients, worksheets, licenses) can reference them.
import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["coach", "client", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  role: userRole("role").notNull().default("client"),
  name: text("name"),
  email: text("email"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
