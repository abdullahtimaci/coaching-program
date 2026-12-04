// Grow Your Practice storage, per coach. Coaches and admins only; each reads and writes
// their own row. Package prices are always clamped to the licensed ranges.
import { eq } from "drizzle-orm";
import * as schema from "../db/schema";
import type { Db, Viewer } from "./clients-repo";
import { RosterError } from "./clients-repo";
import type { PublishedProfile } from "../db/schema";
import { DEFAULT_PACKAGES, sanitizePackages, type PackageSettings } from "./pricing";
import { profileChecklist } from "./profile-rules";

export type GrowthProfile = { headline: string; niche: string; story: string; packages: PackageSettings };
export type Growth = GrowthProfile & {
  playbookDone: number[];
  /** What was last published (null if never), and when */
  published: PublishedProfile | null;
  publishedAt: string | null;
};

export const PROFILE_LIMITS = { headline: 120, niche: 200, story: 2000 } as const;
export const PLAYBOOK_LESSONS = 12;

/** Starting point for a new coach (sample copy from the design prototype). */
export const DEFAULT_PROFILE: GrowthProfile = {
  headline: "Transform your inner beauty into lasting love.",
  niche: "Women dating in midlife who want alignment, not just chemistry.",
  story:
    "As a woman dating in midlife, I know how hard it can be to find genuine love. Through the Timaci Method™, I help clients get clear on what they truly want and recognize alignment beyond chemistry.",
  packages: DEFAULT_PACKAGES,
};

const { coachGrowth } = schema;

function requireStaff(v: Viewer) {
  if (v.role !== "coach" && v.role !== "admin") throw new RosterError("Only coaches can use Grow Your Practice.");
}

/** Validates untrusted profile input. */
export function sanitizeProfile(raw: Partial<Record<keyof GrowthProfile, unknown>>): GrowthProfile {
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  return {
    headline: text(raw.headline, PROFILE_LIMITS.headline),
    niche: text(raw.niche, PROFILE_LIMITS.niche),
    story: text(raw.story, PROFILE_LIMITS.story),
    packages: sanitizePackages(raw.packages),
  };
}

export async function getGrowth(db: Db, v: Viewer): Promise<Growth> {
  requireStaff(v);
  const [row] = await db.select().from(coachGrowth).where(eq(coachGrowth.coachUserId, v.userId)).limit(1);
  if (!row) return { ...DEFAULT_PROFILE, playbookDone: [], published: null, publishedAt: null };
  return {
    headline: row.headline,
    niche: row.niche,
    story: row.story,
    packages: sanitizePackages(row.packages),
    playbookDone: row.playbookDone,
    published: row.published ? { ...row.published, packages: sanitizePackages(row.published.packages) } : null,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}

/**
 * Publishes the SAVED draft: refuses unless it is complete, including the photo (the
 * caller passes the photo from the signed-in account, never from the browser).
 * Records the snapshot timaci.pro should show; the directory connection itself is not built.
 */
export async function publishProfile(db: Db, v: Viewer, photo: { hasPhoto: boolean; url: string | null }) {
  requireStaff(v);
  const [row] = await db.select().from(coachGrowth).where(eq(coachGrowth.coachUserId, v.userId)).limit(1);
  if (!row) throw new RosterError("Save your profile draft first.");
  const draft = { headline: row.headline, niche: row.niche, story: row.story, packages: sanitizePackages(row.packages) };
  const check = profileChecklist(draft, photo.hasPhoto);
  if (!check.complete) {
    throw new RosterError(`Complete your profile before publishing. Missing: ${check.items.filter((i) => !i.done).map((i) => i.label).join(", ")}.`);
  }
  const published: PublishedProfile = { ...draft, photoUrl: photo.url };
  const publishedAt = new Date();
  await db.update(coachGrowth).set({ published, publishedAt }).where(eq(coachGrowth.coachUserId, v.userId));
  return { published, publishedAt: publishedAt.toISOString() };
}

export async function saveProfile(db: Db, v: Viewer, raw: Partial<Record<keyof GrowthProfile, unknown>>) {
  requireStaff(v);
  const p = sanitizeProfile(raw);
  await db
    .insert(coachGrowth)
    .values({ coachUserId: v.userId, ...p })
    .onConflictDoUpdate({ target: coachGrowth.coachUserId, set: { ...p, updatedAt: new Date() } });
  return p;
}

export async function setPlaybookDone(db: Db, v: Viewer, n: number, done: boolean) {
  requireStaff(v);
  if (!Number.isInteger(n) || n < 1 || n > PLAYBOOK_LESSONS) throw new RosterError("Unknown Playbook lesson.");
  const current = (await getGrowth(db, v)).playbookDone;
  const next = [...new Set(done ? [...current, n] : current.filter((x) => x !== n))].sort((a, b) => a - b);
  await db
    .insert(coachGrowth)
    .values({ coachUserId: v.userId, ...DEFAULT_PROFILE, playbookDone: next })
    .onConflictDoUpdate({ target: coachGrowth.coachUserId, set: { playbookDone: next, updatedAt: new Date() } });
  return next;
}
