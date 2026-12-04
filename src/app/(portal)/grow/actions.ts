"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { RosterError } from "@/lib/clients-repo";
import { saveProfile, setPlaybookDone, type GrowthProfile } from "@/lib/growth-repo";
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

/** Saves the coach's profile draft and package settings (prices clamped on the server). */
export async function saveGrowthProfile(input: Partial<Record<keyof GrowthProfile, unknown>>) {
  return run(async () => saveProfile(getDb(), await viewer(), input));
}

export async function markPlaybookLesson(n: number, done: boolean) {
  return run(async () => setPlaybookDone(getDb(), await viewer(), n, done));
}
