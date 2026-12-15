// Server-side: who is viewing the Couples Program (calls auth(), render inside <Suspense>).
import { getDb } from "@/db";
import { getCoupleForUser, type CoupleCtx } from "./couples-repo";
import { getViewer } from "./live";

export type CouplesViewer =
  | { kind: "partner"; ctx: CoupleCtx }
  | { kind: "staff" } // coach/admin: read-only preview with sample content, never partners' reflections
  | { kind: "none" }; // a client who isn't part of a couple

export async function couplesViewer(): Promise<CouplesViewer> {
  const v = await getViewer();
  if (!v) return { kind: "none" };
  if (v.role === "coach" || v.role === "admin") return { kind: "staff" };
  const ctx = await getCoupleForUser(getDb(), v.userId);
  return ctx ? { kind: "partner", ctx } : { kind: "none" };
}

/** Current month as YYYY-MM (server clock, UTC). */
export const currentMonth = () => new Date().toISOString().slice(0, 7);
