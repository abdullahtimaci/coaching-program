"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { RosterError } from "@/lib/clients-repo";
import { currentUser } from "@clerk/nextjs/server";
import { publishProfile, saveProfile, setPlaybookDone, type GrowthProfile } from "@/lib/growth-repo";
import { getViewer, isLive } from "@/lib/live";

export type GrowResult<T = undefined> = { ok: true; value: T } | { ok: false; error: string };

async function run<T>(fn: () => Promise<T>): Promise<GrowResult<T>> {
  if (!isLive()) return { ok: false, error: "Sign-in and the database aren't set up yet." };
  try {
    const value = await fn();
    revalidatePath("/grow", "layout");
    return { ok: true, value };
  } catch (e) {
    if (e instanceof RosterError) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
}

async function viewer() {
  const v = await getViewer();
  if (!v) throw new RosterError("Please sign in again.");
  return v;
}

/** Saves the coach's profile DRAFT and package settings (prices clamped on the server). */
export async function saveGrowthProfile(input: Partial<Record<keyof GrowthProfile, unknown>>) {
  return run(async () => saveProfile(getDb(), await viewer(), input));
}

/** Publishes the saved draft. The photo is read from the signed-in Clerk account. */
export async function publishGrowthProfile() {
  return run(async () => {
    const v = await viewer();
    const u = await currentUser();
    return publishProfile(getDb(), v, { hasPhoto: Boolean(u?.hasImage), url: u?.hasImage ? u.imageUrl : null });
  });
}

export async function markPlaybookLesson(n: number, done: boolean) {
  return run(async () => setPlaybookDone(getDb(), await viewer(), n, done));
}
