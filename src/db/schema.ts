// Portal database (Neon Postgres). Worksheet answers will live here, never in GoHighLevel.
// Clerk is the source of truth for sign-in and role; `users` mirrors Clerk users so
// portal data (clients, worksheets, licenses) can reference them.
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { PackageSettings } from "@/lib/pricing";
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

export const clientStage = pgEnum("client_stage", ["Single", "Dating", "Couple"]);
export const clientIdentity = pgEnum("client_identity", ["Ready", "Believer"]);

/**
 * The roster: one row per client, owned by one coach (coach_user_id).
 * Created when a coach invites the client; client_user_id is filled when the
 * client accepts the invitation and signs up. Admins can reassign coach_user_id.
 * IDs here are Clerk user IDs.
 */
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coachUserId: text("coach_user_id").notNull(),
    clientUserId: text("client_user_id").unique(),
    name: text("name").notNull(),
    /** Stored lowercase */
    email: text("email").notNull().unique(),
    stage: clientStage("stage").notNull().default("Single"),
    currentLesson: integer("current_lesson").notNull().default(1),
    identity: clientIdentity("identity").notNull().default("Ready"),
    note: text("note"),
    invitationId: text("invitation_id"),
    invitedAt: timestamp("invited_at", { withTimezone: true }).notNull().defaultNow(),
    joinedAt: timestamp("joined_at", { withTimezone: true }),
  },
  (t) => [index("clients_coach_idx").on(t.coachUserId)],
);

/**
 * Grow Your Practice, per coach: directory profile draft, package settings (prices
 * clamped to the licensed ranges) and Playbook progress. Not published anywhere and no
 * payments: publishing to timaci.pro / GoHighLevel waits on Anna's pricing decisions.
 */
export const coachGrowth = pgTable("coach_growth", {
  coachUserId: text("coach_user_id").primaryKey(),
  headline: text("headline").notNull().default(""),
  niche: text("niche").notNull().default(""),
  story: text("story").notNull().default(""),
  packages: jsonb("packages").$type<PackageSettings>().notNull(),
  playbookDone: integer("playbook_done").array().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
