// "Live" = Clerk and the database are both configured: real roster, real profiles.
// Otherwise screens fall back to the labelled sample data (demo mode).
import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/db";
import { parseRole } from "./access";
import { CLERK_ENABLED } from "./auth-config";
import { upsertUser, type Viewer } from "./clients-repo";
import { viewerRole, viewerUserId } from "./viewer";
import { dbConfigured } from "./worksheet-store";

export const isLive = () => CLERK_ENABLED && dbConfigured();

/** The signed-in viewer (calls auth(): render inside <Suspense>). */
export async function getViewer(): Promise<Viewer | null> {
  const [userId, role] = await Promise.all([viewerUserId(), viewerRole()]);
  return userId && role ? { userId, role } : null;
}

/**
 * Makes sure the signed-in coach/admin has a `users` row (so admins can assign
 * clients to them) even if the Clerk webhook hasn't run yet.
 */
export async function ensureViewerUser() {
  const u = await currentUser();
  if (!u) return;
  await upsertUser(getDb(), {
    clerkUserId: u.id,
    role: parseRole(u.publicMetadata?.role, "client"),
    name: u.fullName || null,
    email: u.primaryEmailAddress?.emailAddress ?? null,
  });
}
