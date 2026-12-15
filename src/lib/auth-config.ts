// Clerk turns on when its publishable key is set (inlined at build time).
// Without it the portal runs in demo mode with the sidebar role switch.
export const CLERK_ENABLED = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
