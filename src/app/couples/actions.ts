"use server";

// Every action derives the couple and partner slot from the signed-in user; the browser
// never says whose data to read or write.
import { getDb } from "@/db";
import { RosterError } from "@/lib/clients-repo";
import {
  getCoupleForUser, saveOwnCheckin, saveOwnReflection, setDone, setOwnDrit, setOwnTop5, setRencya,
  type Agreement, type CoupleCtx,
} from "@/lib/couples-repo";
import { getViewer, isLive } from "@/lib/live";

export type CpResult<T> = { ok: true; value: T } | { ok: false; error: string };

async function asPartner<T>(fn: (ctx: CoupleCtx) => Promise<T>): Promise<CpResult<T>> {
  if (!isLive()) return { ok: false, error: "Sign-in and the database aren't set up yet." };
  try {
    const v = await getViewer();
    const ctx = v && v.role === "client" ? await getCoupleForUser(getDb(), v.userId) : null;
    if (!ctx) return { ok: false, error: "Only the two partners can save here." };
    return { ok: true, value: await fn(ctx) };
  } catch (e) {
    if (e instanceof RosterError) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
}

export async function saveReflectionAction(lesson: number, text: string) {
  return asPartner(async (ctx) => { await saveOwnReflection(getDb(), ctx, lesson, text); return null; });
}

export async function setDoneAction(lesson: number, done: boolean) {
  return asPartner((ctx) => setDone(getDb(), ctx, lesson, done));
}

export async function setTop5Action(list: string[]): Promise<CpResult<Agreement>> {
  return asPartner((ctx) => setOwnTop5(getDb(), ctx, list));
}

export async function setDritAction(list: string[]): Promise<CpResult<Agreement>> {
  return asPartner((ctx) => setOwnDrit(getDb(), ctx, list));
}

export async function setRencyaAction(key: string, status: string): Promise<CpResult<Agreement>> {
  return asPartner((ctx) => setRencya(getDb(), ctx, key, status));
}

export async function saveCheckinAction(month: string, ratings: number[]) {
  return asPartner((ctx) => saveOwnCheckin(getDb(), ctx, month, ratings));
}
