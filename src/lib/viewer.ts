// Server-side: the signed-in viewer's role, read from the Clerk session.
// Returns null in demo mode (no Clerk), where there is no server-side identity.
// Calling this makes the caller dynamic, so render it inside <Suspense>.
import { auth } from "@clerk/nextjs/server";
import { parseRole, type Role } from "./access";
import { CLERK_ENABLED } from "./auth-config";

export async function viewerRole(): Promise<Role | null> {
  if (!CLERK_ENABLED) return null;
  const { userId, sessionClaims } = await auth();
  if (!userId) return "client";
  return parseRole(sessionClaims?.metadata?.role, "client");
}

export async function viewerUserId(): Promise<string | null> {
  if (!CLERK_ENABLED) return null;
  return (await auth()).userId;
}
