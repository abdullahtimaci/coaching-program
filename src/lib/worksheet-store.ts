// Server-side worksheet storage. Answers live only in the portal database.
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { CLERK_ENABLED } from "./auth-config";
import type { Tool } from "./tools";
import { viewerRole, viewerUserId } from "./viewer";
import { EMPTY_ANSWERS, sanitize, type Answers } from "./worksheet";

/**
 * How the worksheet saves for this viewer:
 * - local: demo mode, saved in this browser only
 * - db: signed-in client, saved to the portal database
 * - staff: coach/admin using it as a live handout, not saved
 * - off: signed-in client but the database isn't configured yet
 * - view: a coach reading their client's answers (read-only)
 */
export type SaveMode = "local" | "db" | "staff" | "off" | "view";

export const dbConfigured = () => Boolean(process.env.DATABASE_URL);

/** Calls auth() in Clerk mode, so render inside <Suspense>. */
export async function loadWorksheet(tool: Tool): Promise<{ mode: SaveMode; initial: Answers }> {
  if (!CLERK_ENABLED) return { mode: "local", initial: EMPTY_ANSWERS };
  const role = await viewerRole();
  if (role !== "client") return { mode: "staff", initial: EMPTY_ANSWERS };
  const userId = await viewerUserId();
  if (!userId || !dbConfigured()) return { mode: "off", initial: EMPTY_ANSWERS };
  const { worksheetAnswers: w } = schema;
  const [row] = await getDb()
    .select({ answers: w.answers })
    .from(w)
    .where(and(eq(w.clerkUserId, userId), eq(w.toolId, tool.id)))
    .limit(1);
  return { mode: "db", initial: row ? sanitize(tool, row.answers) : EMPTY_ANSWERS };
}
