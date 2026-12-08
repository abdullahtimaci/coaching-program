"use server";

import { getDb, schema } from "@/db";
import { CLERK_ENABLED } from "@/lib/auth-config";
import { toolById } from "@/lib/tools";
import { viewerRole, viewerUserId } from "@/lib/viewer";
import { dbConfigured } from "@/lib/worksheet-store";
import { sanitize, statusOf, type ToolStatus } from "@/lib/worksheet";

export type SaveResult = { ok: true; status: ToolStatus } | { ok: false; error: string };

/** Saves the signed-in client's own answers. Input is re-validated here. */
export async function saveWorksheet(toolId: string, raw: unknown): Promise<SaveResult> {
  if (!CLERK_ENABLED || !dbConfigured()) return { ok: false, error: "Saving isn't set up yet." };
  const [userId, role] = await Promise.all([viewerUserId(), viewerRole()]);
  if (!userId) return { ok: false, error: "Please sign in again." };
  if (role !== "client") return { ok: false, error: "Only clients save their own worksheets." };
  const tool = toolById(toolId);
  if (!tool) return { ok: false, error: "Unknown worksheet." };

  const answers = sanitize(tool, raw);
  const status = statusOf(tool, answers);
  const { worksheetAnswers: w } = schema;
  try {
    await getDb()
      .insert(w)
      .values({ clerkUserId: userId, toolId: tool.id, answers, status })
      .onConflictDoUpdate({ target: [w.clerkUserId, w.toolId], set: { answers, status, updatedAt: new Date() } });
  } catch {
    return { ok: false, error: "Couldn't save. Your answers are still on this page; try again." };
  }
  return { ok: true, status };
}
