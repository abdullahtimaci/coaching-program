// Roster data access. Every function takes the viewer and enforces:
// - coaches see and change only their own clients
// - admins see all clients and can reassign them
// - clients never read the roster
import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "../db/schema";
import type { Role } from "./access";

// Works with the Neon driver in the app and PGlite in tests.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<PgQueryResultHKT, typeof schema, any>;
export type Viewer = { userId: string; role: Role };
export type ClientRow = typeof schema.clients.$inferSelect;
export type Stage = (typeof schema.clientStage.enumValues)[number];
export type Identity = (typeof schema.clientIdentity.enumValues)[number];

export const STAGES = schema.clientStage.enumValues;
export const IDENTITIES = schema.clientIdentity.enumValues;
export const LESSON_COUNT = 20;

/** A rule was broken; the message is safe to show to the user. */
export class RosterError extends Error {}

const { clients, users, worksheetAnswers } = schema;
const isStaff = (v: Viewer) => v.role === "coach" || v.role === "admin";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireStaff(v: Viewer) {
  if (!isStaff(v)) throw new RosterError("Only coaches and admins can manage clients.");
}

/** Clients this viewer may see. Admins also get the coach's name. */
export async function listClients(db: Db, v: Viewer) {
  if (!isStaff(v)) return [];
  const rows = await db
    .select({ client: clients, coachName: users.name })
    .from(clients)
    .leftJoin(users, eq(users.clerkUserId, clients.coachUserId))
    .where(v.role === "admin" ? undefined : eq(clients.coachUserId, v.userId))
    .orderBy(asc(clients.name));
  return rows.map((r) => ({ ...r.client, coachName: r.coachName }));
}

/** One client, or null if it doesn't exist or this viewer may not see it. */
export async function getClient(db: Db, v: Viewer, id: string): Promise<ClientRow | null> {
  if (!isStaff(v) || !UUID.test(id)) return null;
  const [row] = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  if (!row) return null;
  return v.role === "admin" || row.coachUserId === v.userId ? row : null;
}

async function requireOwned(db: Db, v: Viewer, id: string) {
  requireStaff(v);
  const row = await getClient(db, v, id);
  if (!row) throw new RosterError("Client not found.");
  return row;
}

/** Creates the roster row for an invite. The caller then sends the Clerk invitation. */
export async function createInvite(db: Db, v: Viewer, input: { name: string; email: string; stage: string }) {
  requireStaff(v);
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase();
  if (!name) throw new RosterError("Enter the client's name.");
  if (!EMAIL.test(email) || email.length > 254) throw new RosterError("Enter a valid email address.");
  const stage = (STAGES as readonly string[]).includes(input.stage) ? (input.stage as Stage) : "Single";
  const [existing] = await db.select({ id: clients.id }).from(clients).where(eq(clients.email, email)).limit(1);
  if (existing) throw new RosterError("This email is already on a coach's roster.");
  const [row] = await db.insert(clients).values({ coachUserId: v.userId, name, email, stage }).returning();
  return row;
}

export async function setInvitationId(db: Db, id: string, invitationId: string) {
  await db.update(clients).set({ invitationId }).where(eq(clients.id, id));
}

/**
 * Removes an invite that hasn't been accepted. A couple's invite is cancelled for both
 * partners together (only while neither has joined). Returns the Clerk invitation IDs to revoke.
 */
export async function cancelInvite(db: Db, v: Viewer, id: string): Promise<string[]> {
  const row = await requireOwned(db, v, id);
  if (row.clientUserId) throw new RosterError("This client has already joined.");
  const { couples } = schema;
  const [couple] = await db
    .select()
    .from(couples)
    .where(or(eq(couples.partnerAClientId, id), eq(couples.partnerBClientId, id)))
    .limit(1);
  const ids = couple ? [couple.partnerAClientId, couple.partnerBClientId] : [id];
  const rows = await db.select().from(clients).where(inArray(clients.id, ids));
  if (rows.some((r) => r.clientUserId)) throw new RosterError("Their partner has already joined. Ask an admin to change the couple.");
  await db.delete(clients).where(inArray(clients.id, ids)); // the couple row cascades
  return rows.map((r) => r.invitationId).filter((x): x is string => Boolean(x));
}

/** A coach updates their client's stage, current lesson, identity or note. */
export async function updateClient(
  db: Db,
  v: Viewer,
  id: string,
  input: { stage?: string; currentLesson?: number; identity?: string; note?: string },
) {
  await requireOwned(db, v, id);
  const set: Partial<typeof clients.$inferInsert> = {};
  if (input.stage !== undefined) {
    if (!(STAGES as readonly string[]).includes(input.stage)) throw new RosterError("Unknown stage.");
    set.stage = input.stage as Stage;
  }
  if (input.identity !== undefined) {
    if (!(IDENTITIES as readonly string[]).includes(input.identity)) throw new RosterError("Unknown identity.");
    set.identity = input.identity as Identity;
  }
  if (input.currentLesson !== undefined) {
    const n = input.currentLesson;
    if (!Number.isInteger(n) || n < 1 || n > LESSON_COUNT) throw new RosterError(`Lesson must be 1 to ${LESSON_COUNT}.`);
    set.currentLesson = n;
  }
  if (input.note !== undefined) set.note = input.note.trim().slice(0, 500) || null;
  if (Object.keys(set).length) await db.update(clients).set(set).where(eq(clients.id, id));
}

/** Coaches an admin can assign clients to. */
export async function listCoaches(db: Db) {
  return db
    .select({ userId: users.clerkUserId, name: users.name, email: users.email, role: users.role })
    .from(users)
    .where(inArray(users.role, ["coach", "admin"]))
    .orderBy(asc(users.name));
}

/**
 * Admin only: move a client to another coach. Couples move together (both partners).
 * `expectedFromCoach` is the coach the admin saw on the confirmation step; if the client has
 * moved since, nothing changes. Every moved client is written to the reassignment log.
 */
export async function reassignClient(db: Db, v: Viewer, id: string, coachUserId: string, expectedFromCoach?: string) {
  if (v.role !== "admin") throw new RosterError("Only admins can reassign clients.");
  const row = await requireOwned(db, v, id);
  if (expectedFromCoach !== undefined && row.coachUserId !== expectedFromCoach) {
    throw new RosterError("This client's coach changed since you opened the page. Reload and try again.");
  }
  if (row.coachUserId === coachUserId) throw new RosterError("That coach already has this client.");
  const [coach] = await db
    .select({ id: users.clerkUserId })
    .from(users)
    .where(and(eq(users.clerkUserId, coachUserId), inArray(users.role, ["coach", "admin"])))
    .limit(1);
  if (!coach) throw new RosterError("That person isn't a coach.");
  const { couples, reassignmentLog } = schema;
  const [couple] = await db
    .select()
    .from(couples)
    .where(or(eq(couples.partnerAClientId, id), eq(couples.partnerBClientId, id)))
    .limit(1);
  const ids = couple ? [couple.partnerAClientId, couple.partnerBClientId] : [id];
  const moving = await db.select().from(clients).where(inArray(clients.id, ids));
  await db.update(clients).set({ coachUserId }).where(inArray(clients.id, ids));
  if (couple) await db.update(couples).set({ coachUserId }).where(eq(couples.id, couple.id));
  await db.insert(reassignmentLog).values(
    moving.map((c) => ({ clientId: c.id, clientName: c.name, adminUserId: v.userId, fromCoachUserId: c.coachUserId, toCoachUserId: coachUserId })),
  );
  return moving.length;
}

export type ReassignmentEntry = { id: string; at: string; clientId: string; clientName: string; admin: string; fromCoach: string; toCoach: string };

/** Admin only: the reassignment log, newest first, with names. */
export async function listReassignments(db: Db, v: Viewer, limit = 20): Promise<ReassignmentEntry[]> {
  if (v.role !== "admin") throw new RosterError("Only admins can see the reassignment log.");
  const { reassignmentLog: log } = schema;
  const rows = await db.select().from(log).orderBy(desc(log.createdAt)).limit(limit);
  const ids = [...new Set(rows.flatMap((r) => [r.adminUserId, r.fromCoachUserId, r.toCoachUserId]))];
  const people = ids.length ? await db.select({ id: users.clerkUserId, name: users.name, email: users.email }).from(users).where(inArray(users.clerkUserId, ids)) : [];
  const name = (id: string) => { const p = people.find((x) => x.id === id); return p?.name || p?.email || "Former coach"; };
  return rows.map((r) => ({
    id: r.id, at: r.createdAt.toISOString(), clientId: r.clientId, clientName: r.clientName,
    admin: name(r.adminUserId), fromCoach: name(r.fromCoachUserId), toCoach: name(r.toCoachUserId),
  }));
}

/**
 * Links a newly signed-up user to their roster row: by the record ID carried in the
 * invitation's public metadata, else by email. Only unclaimed rows are linked.
 */
export async function linkClientAccount(db: Db, u: { clerkUserId: string; email: string | null; clientRecordId?: unknown }) {
  const byId = typeof u.clientRecordId === "string" && UUID.test(u.clientRecordId) ? u.clientRecordId : null;
  const match = byId ? eq(clients.id, byId) : u.email ? eq(clients.email, u.email.toLowerCase()) : null;
  if (!match) return null;
  const [row] = await db
    .update(clients)
    .set({ clientUserId: u.clerkUserId, joinedAt: new Date() })
    .where(and(match, isNull(clients.clientUserId)))
    .returning({ id: clients.id });
  return row?.id ?? null;
}

/** Mirrors a Clerk user into `users` (webhook and on-visit sync). */
export async function upsertUser(db: Db, u: { clerkUserId: string; role: Role; name: string | null; email: string | null }) {
  await db
    .insert(users)
    .values(u)
    .onConflictDoUpdate({ target: users.clerkUserId, set: { role: u.role, name: u.name, email: u.email } });
}

/** The client's own roster row (for their Today screen). */
export async function ownClientRecord(db: Db, clerkUserId: string) {
  const [row] = await db.select().from(clients).where(eq(clients.clientUserId, clerkUserId)).limit(1);
  return row ?? null;
}

/** A visible client's worksheet answers, by tool ID. */
export async function clientAnswers(db: Db, v: Viewer, id: string) {
  const row = await getClient(db, v, id);
  if (!row?.clientUserId) return {};
  const rows = await db
    .select({ toolId: worksheetAnswers.toolId, answers: worksheetAnswers.answers })
    .from(worksheetAnswers)
    .where(eq(worksheetAnswers.clerkUserId, row.clientUserId));
  return Object.fromEntries(rows.map((r) => [r.toolId, r.answers]));
}
