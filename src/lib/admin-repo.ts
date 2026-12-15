// Admin overview: read-only view of every coach's roster. Admins only.
import { asc, inArray } from "drizzle-orm";
import * as schema from "../db/schema";
import { RosterError, STAGES, type Db, type Stage, type Viewer } from "./clients-repo";

export type OverviewClient = { id: string; name: string; email: string; stage: Stage; lesson: number; joined: boolean };
export type OverviewCoach = { userId: string; name: string; email: string | null; role: "coach" | "admin"; clients: OverviewClient[] };
export type AdminOverview = {
  totals: { coaches: number; clients: number; active: number; invited: number };
  coaches: OverviewCoach[];
  /** Clients whose coach is no longer a coach or admin (e.g. the account was removed). */
  unassigned: OverviewClient[];
  byStage: Record<Stage, OverviewClient[]>;
};

export function buildOverview(
  coachRows: { userId: string; name: string | null; email: string | null; role: "coach" | "admin" | "client" }[],
  clientRows: (OverviewClient & { coachUserId: string })[],
): AdminOverview {
  const staff = coachRows.filter((c) => c.role === "coach" || c.role === "admin");
  const byCoach = new Map<string, OverviewClient[]>();
  for (const c of clientRows) byCoach.set(c.coachUserId, [...(byCoach.get(c.coachUserId) ?? []), c]);
  const coaches: OverviewCoach[] = staff
    .map((s) => ({ userId: s.userId, name: s.name || s.email || s.userId, email: s.email, role: s.role as "coach" | "admin", clients: byCoach.get(s.userId) ?? [] }))
    // Every coach is listed; admins only if they have clients.
    .filter((c) => c.role === "coach" || c.clients.length > 0)
    .sort((a, b) => b.clients.length - a.clients.length || a.name.localeCompare(b.name));
  const staffIds = new Set(staff.map((s) => s.userId));
  const strip = (c: OverviewClient & { coachUserId: string }): OverviewClient => ({ id: c.id, name: c.name, email: c.email, stage: c.stage, lesson: c.lesson, joined: c.joined });
  const all = clientRows.map(strip);
  return {
    totals: {
      coaches: staff.filter((s) => s.role === "coach").length,
      clients: clientRows.length,
      active: clientRows.filter((c) => c.joined).length,
      invited: clientRows.filter((c) => !c.joined).length,
    },
    coaches,
    unassigned: clientRows.filter((c) => !staffIds.has(c.coachUserId)).map(strip),
    byStage: Object.fromEntries(STAGES.map((s) => [s, all.filter((c) => c.stage === s)])) as Record<Stage, OverviewClient[]>,
  };
}

export async function adminOverview(db: Db, v: Viewer): Promise<AdminOverview> {
  if (v.role !== "admin") throw new RosterError("Only admins can see the admin overview.");
  const { users, clients } = schema;
  const [coachRows, clientRows] = await Promise.all([
    db.select({ userId: users.clerkUserId, name: users.name, email: users.email, role: users.role }).from(users).where(inArray(users.role, ["coach", "admin"])),
    db.select().from(clients).orderBy(asc(clients.name)),
  ]);
  return buildOverview(
    coachRows,
    clientRows.map((c) => ({ id: c.id, name: c.name, email: c.email, stage: c.stage, lesson: c.currentLesson, joined: Boolean(c.clientUserId), coachUserId: c.coachUserId })),
  );
}
