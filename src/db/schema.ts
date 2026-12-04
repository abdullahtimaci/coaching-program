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
  /** Snapshot of the draft at the last "Publish to timaci.pro" (what the directory should show). */
  published: jsonb("published").$type<PublishedProfile>(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

/**
 * Audit log of reassignments: who moved which client from which coach to which, and when.
 * No foreign key on client_id so history survives if the client is later removed.
 */
export const reassignmentLog = pgTable(
  "reassignment_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id").notNull(),
    clientName: text("client_name").notNull(),
    adminUserId: text("admin_user_id").notNull(),
    fromCoachUserId: text("from_coach_user_id").notNull(),
    toCoachUserId: text("to_coach_user_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reassignment_log_created_idx").on(t.createdAt)],
);

export type PublishedProfile = { headline: string; niche: string; story: string; packages: PackageSettings; photoUrl: string | null };

/**
 * Couples Program: two linked partner accounts. Each partner is a row on the coach's
 * roster (clients); a couple links the two rows as partner A and partner B.
 */
export const couples = pgTable("couples", {
  id: uuid("id").primaryKey().defaultRandom(),
  coachUserId: text("coach_user_id").notNull(),
  partnerAClientId: uuid("partner_a_client_id").notNull().unique().references(() => clients.id, { onDelete: "cascade" }),
  partnerBClientId: uuid("partner_b_client_id").notNull().unique().references(() => clients.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Lessons the couple marked complete together (shared). */
export const coupleLessonsDone = pgTable(
  "couple_lessons_done",
  {
    coupleId: uuid("couple_id").notNull().references(() => couples.id, { onDelete: "cascade" }),
    lesson: integer("lesson").notNull(),
    doneAt: timestamp("done_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("couple_lessons_done_uq").on(t.coupleId, t.lesson)],
);

/**
 * PRIVATE per-partner reflections. Only ever read by author_user_id: a partner never
 * sees the other's text (enforced in src/lib/couples-repo.ts).
 */
export const coupleReflections = pgTable(
  "couple_reflections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id").notNull().references(() => couples.id, { onDelete: "cascade" }),
    lesson: integer("lesson").notNull(),
    authorUserId: text("author_user_id").notNull(),
    text: text("text").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("couple_reflections_uq").on(t.coupleId, t.lesson, t.authorUserId)],
);

/** Our Timaci Agreement (shared): each partner's Top 5 and DRiT picks, and Rencya status per key. */
export const coupleAgreements = pgTable("couple_agreements", {
  coupleId: uuid("couple_id").primaryKey().references(() => couples.id, { onDelete: "cascade" }),
  top5A: text("top5_a").array().notNull().default([]),
  top5B: text("top5_b").array().notNull().default([]),
  dritA: text("drit_a").array().notNull().default([]),
  dritB: text("drit_b").array().notNull().default([]),
  rencya: jsonb("rencya").$type<Record<string, string>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Monthly Check-In ratings (1–5 per question), one row per partner per month (shared). */
export const coupleCheckins = pgTable(
  "couple_checkins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id").notNull().references(() => couples.id, { onDelete: "cascade" }),
    month: text("month").notNull(),
    authorUserId: text("author_user_id").notNull(),
    ratings: integer("ratings").array().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("couple_checkins_uq").on(t.coupleId, t.month, t.authorUserId)],
);
