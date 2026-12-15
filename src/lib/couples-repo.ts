// Couples Program data access.
// PRIVACY RULE: a partner's reflections are only ever read by their author. Every function
// here derives the couple and the partner's slot from the signed-in user's own ID; there is
// no function that returns another user's reflection text.
import { and, count, eq, ne, or } from "drizzle-orm";
import * as schema from "../db/schema";
import { CP_LESSONS, CP_QUALITIES, DRIT_MAX, RENCYA_STATUS, TOP5_MAX, CHECKIN_QUESTIONS } from "./couples-data";
import { RosterError, createInvite, type Db, type Viewer } from "./clients-repo";
import { toolById } from "./tools";

const { couples, clients, coupleLessonsDone, coupleReflections, coupleAgreements, coupleCheckins } = schema;

export type Slot = "a" | "b";
export type Partner = { name: string; firstName: string; joined: boolean };
/** The signed-in partner's view of their couple. */
export type CoupleCtx = { coupleId: string; userId: string; slot: Slot; me: Partner; partner: Partner };
export type Agreement = { top5: Record<Slot, string[]>; drit: Record<Slot, string[]>; rencya: Record<string, string> };

export const MAX_REFLECTION = 5000;
const DRIT_ITEMS = (() => {
  const t = toolById("drit");
  return t?.kind === "pick" ? t.items : [];
})();
const RENCYA_KEYS = (() => {
  const t = toolById("rencya");
  return t?.kind === "rencya" ? t.keys.map((k) => k.k) : [];
})();
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

const partnerOf = (row: { name: string; clientUserId: string | null }): Partner => ({
  name: row.name,
  firstName: row.name.split(/\s+/)[0] || row.name,
  joined: Boolean(row.clientUserId),
});

/** The couple the signed-in user belongs to, with their slot; null if they aren't a partner. */
export async function getCoupleForUser(db: Db, userId: string): Promise<CoupleCtx | null> {
  const [mine] = await db.select().from(clients).where(eq(clients.clientUserId, userId)).limit(1);
  if (!mine) return null;
  const [c] = await db
    .select()
    .from(couples)
    .where(or(eq(couples.partnerAClientId, mine.id), eq(couples.partnerBClientId, mine.id)))
    .limit(1);
  if (!c) return null;
  const slot: Slot = c.partnerAClientId === mine.id ? "a" : "b";
  const otherId = slot === "a" ? c.partnerBClientId : c.partnerAClientId;
  const [other] = await db.select().from(clients).where(eq(clients.id, otherId)).limit(1);
  if (!other) return null;
  return { coupleId: c.id, userId, slot, me: partnerOf(mine), partner: partnerOf(other) };
}

/* ---------- Lessons completed together (shared) ---------- */

export async function listDone(db: Db, ctx: CoupleCtx) {
  const rows = await db.select({ lesson: coupleLessonsDone.lesson }).from(coupleLessonsDone).where(eq(coupleLessonsDone.coupleId, ctx.coupleId));
  return rows.map((r) => r.lesson).sort((a, b) => a - b);
}

export async function setDone(db: Db, ctx: CoupleCtx, lesson: number, done: boolean) {
  if (!CP_LESSONS.some((l) => l.n === lesson)) throw new RosterError("Unknown lesson.");
  if (done) await db.insert(coupleLessonsDone).values({ coupleId: ctx.coupleId, lesson }).onConflictDoNothing();
  else await db.delete(coupleLessonsDone).where(and(eq(coupleLessonsDone.coupleId, ctx.coupleId), eq(coupleLessonsDone.lesson, lesson)));
  return listDone(db, ctx);
}

/* ---------- Private reflections ---------- */

/** The signed-in partner's OWN reflection for a lesson (never the partner's). */
export async function getOwnReflection(db: Db, ctx: CoupleCtx, lesson: number) {
  const [r] = await db
    .select({ text: coupleReflections.text })
    .from(coupleReflections)
    .where(and(eq(coupleReflections.coupleId, ctx.coupleId), eq(coupleReflections.lesson, lesson), eq(coupleReflections.authorUserId, ctx.userId)))
    .limit(1);
  return r?.text ?? "";
}

/** Whether the partner has written a reflection for this lesson. Returns a boolean only, never text. */
export async function partnerHasReflected(db: Db, ctx: CoupleCtx, lesson: number) {
  const [r] = await db
    .select({ n: count() })
    .from(coupleReflections)
    .where(and(eq(coupleReflections.coupleId, ctx.coupleId), eq(coupleReflections.lesson, lesson), ne(coupleReflections.authorUserId, ctx.userId)));
  return (r?.n ?? 0) > 0;
}

export async function saveOwnReflection(db: Db, ctx: CoupleCtx, lesson: number, text: unknown) {
  if (!CP_LESSONS.some((l) => l.n === lesson)) throw new RosterError("Unknown lesson.");
  const t = typeof text === "string" ? text.slice(0, MAX_REFLECTION) : "";
  if (!t.trim()) {
    await db.delete(coupleReflections).where(and(eq(coupleReflections.coupleId, ctx.coupleId), eq(coupleReflections.lesson, lesson), eq(coupleReflections.authorUserId, ctx.userId)));
    return;
  }
  await db
    .insert(coupleReflections)
    .values({ coupleId: ctx.coupleId, lesson, authorUserId: ctx.userId, text: t })
    .onConflictDoUpdate({ target: [coupleReflections.coupleId, coupleReflections.lesson, coupleReflections.authorUserId], set: { text: t, updatedAt: new Date() } });
}

/* ---------- Our Timaci Agreement (shared; each partner edits their own picks) ---------- */

export async function getAgreement(db: Db, ctx: CoupleCtx): Promise<Agreement> {
  const [r] = await db.select().from(coupleAgreements).where(eq(coupleAgreements.coupleId, ctx.coupleId)).limit(1);
  return {
    top5: { a: r?.top5A ?? [], b: r?.top5B ?? [] },
    drit: { a: r?.dritA ?? [], b: r?.dritB ?? [] },
    rencya: r?.rencya ?? {},
  };
}

const uniqueAllowed = (raw: unknown, allowed: string[], max: number) =>
  [...new Set((Array.isArray(raw) ? raw : []).filter((x): x is string => typeof x === "string" && allowed.includes(x)))].slice(0, max);

async function upsertAgreement(db: Db, ctx: CoupleCtx, set: Partial<typeof coupleAgreements.$inferInsert>) {
  await db
    .insert(coupleAgreements)
    .values({ coupleId: ctx.coupleId, ...set })
    .onConflictDoUpdate({ target: coupleAgreements.coupleId, set: { ...set, updatedAt: new Date() } });
  return getAgreement(db, ctx);
}

/** Sets the signed-in partner's OWN Top 5 picks (max 3 from the qualities list). */
export function setOwnTop5(db: Db, ctx: CoupleCtx, raw: unknown) {
  const v = uniqueAllowed(raw, CP_QUALITIES, TOP5_MAX);
  return upsertAgreement(db, ctx, ctx.slot === "a" ? { top5A: v } : { top5B: v });
}

/** Sets the signed-in partner's OWN DRiT picks (max 7 from the DRiT list). */
export function setOwnDrit(db: Db, ctx: CoupleCtx, raw: unknown) {
  const v = uniqueAllowed(raw, DRIT_ITEMS, DRIT_MAX);
  return upsertAgreement(db, ctx, ctx.slot === "a" ? { dritA: v } : { dritB: v });
}

/** Either partner sets a Rencya key's shared status. */
export async function setRencya(db: Db, ctx: CoupleCtx, key: string, status: string) {
  if (!RENCYA_KEYS.includes(key)) throw new RosterError("Unknown Rencya key.");
  if (!RENCYA_STATUS.some((s) => s.id === status)) throw new RosterError("Unknown status.");
  const cur = (await getAgreement(db, ctx)).rencya;
  return upsertAgreement(db, ctx, { rencya: { ...cur, [key]: status } });
}

/* ---------- Monthly Check-In (shared ratings; each partner edits their own) ---------- */

const cleanRatings = (raw: unknown) =>
  CHECKIN_QUESTIONS.map((_, i) => {
    const v = Array.isArray(raw) ? Number(raw[i]) : 0;
    return Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0; // 0 = not answered
  });

export async function getCheckin(db: Db, ctx: CoupleCtx, month: string) {
  if (!MONTH.test(month)) throw new RosterError("Unknown month.");
  const rows = await db
    .select({ author: coupleCheckins.authorUserId, ratings: coupleCheckins.ratings })
    .from(coupleCheckins)
    .where(and(eq(coupleCheckins.coupleId, ctx.coupleId), eq(coupleCheckins.month, month)));
  const mine = rows.find((r) => r.author === ctx.userId)?.ratings ?? cleanRatings(null);
  const theirs = rows.find((r) => r.author !== ctx.userId)?.ratings ?? cleanRatings(null);
  return { mine, theirs };
}

export async function saveOwnCheckin(db: Db, ctx: CoupleCtx, month: string, raw: unknown) {
  if (!MONTH.test(month)) throw new RosterError("Unknown month.");
  const ratings = cleanRatings(raw);
  await db
    .insert(coupleCheckins)
    .values({ coupleId: ctx.coupleId, month, authorUserId: ctx.userId, ratings })
    .onConflictDoUpdate({ target: [coupleCheckins.coupleId, coupleCheckins.month, coupleCheckins.authorUserId], set: { ratings, updatedAt: new Date() } });
  return getCheckin(db, ctx, month);
}

/** Months in which both partners answered every question. */
export async function completedCheckins(db: Db, ctx: CoupleCtx) {
  const rows = await db.select({ month: coupleCheckins.month, ratings: coupleCheckins.ratings }).from(coupleCheckins).where(eq(coupleCheckins.coupleId, ctx.coupleId));
  const full = new Map<string, number>();
  for (const r of rows) if (r.ratings.every((v) => v >= 1)) full.set(r.month, (full.get(r.month) ?? 0) + 1);
  return [...full.values()].filter((n) => n >= 2).length;
}

/* ---------- Coach: invite a couple ---------- */

/**
 * Creates both partners' roster rows (stage Couple) and links them as a couple, owned by
 * the inviting coach. The caller sends each partner their own Clerk invitation.
 */
export async function createCoupleInvite(
  db: Db,
  v: Viewer,
  a: { name: string; email: string },
  b: { name: string; email: string },
) {
  if (a.email.trim().toLowerCase() === b.email.trim().toLowerCase()) throw new RosterError("Each partner needs their own email address.");
  const rowA = await createInvite(db, v, { ...a, stage: "Couple" });
  let rowB;
  try {
    rowB = await createInvite(db, v, { ...b, stage: "Couple" });
  } catch (e) {
    await db.delete(clients).where(eq(clients.id, rowA.id)); // no partial couples
    throw e;
  }
  const [c] = await db.insert(couples).values({ coachUserId: v.userId, partnerAClientId: rowA.id, partnerBClientId: rowB.id }).returning();
  return { couple: c, a: rowA, b: rowB };
}

/** The couple a roster row belongs to (for reassigning both partners together). */
export async function coupleOfClient(db: Db, clientId: string) {
  const [c] = await db.select().from(couples).where(or(eq(couples.partnerAClientId, clientId), eq(couples.partnerBClientId, clientId))).limit(1);
  return c ?? null;
}

