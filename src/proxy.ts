import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { canAccess, parseRole } from "@/lib/access";
import { CLERK_ENABLED } from "@/lib/auth-config";

// Webhooks authenticate with their own signature, not a user session.
const isPublic = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)", "/api/webhooks(.*)"]);

// With Clerk on: every portal route needs a signed-in user, and the user's role
// (Clerk public metadata) decides which routes they can open. Users without a
// role are treated as clients (least privilege).
const withClerk = clerkMiddleware(async (auth, req) => {
  if (isPublic(req)) return;
  const { userId, sessionClaims, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn({ returnBackUrl: req.url });
  const role = parseRole(sessionClaims?.metadata?.role, "client");
  if (!canAccess(role, req.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/method/today", req.url));
  }
});

// Demo mode (no Clerk keys): no auth, everything passes through.
export default CLERK_ENABLED ? withClerk : () => NextResponse.next();

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
