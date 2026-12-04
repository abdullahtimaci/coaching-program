// Who can open which routes. Shared by the proxy (server-side enforcement when
// Clerk is on) and the in-app RoleGate (UI), so the two never drift apart.

export type Role = "coach" | "client" | "admin";
export const ROLES: Role[] = ["coach", "client", "admin"];

/**
 * Clients only see their own program: Today, individual lesson handouts
 * (/method/curriculum/<n>) and worksheets. The curriculum overview is coach/admin only.
 */
const CLIENT_ROUTES = [/^\/$/, /^\/method\/today\/?$/, /^\/method\/curriculum\/\d+\/?$/, /^\/method\/toolkit(\/.*)?$/, /^\/couples(\/.*)?$/];
const ADMIN_ROUTES = [/^\/admin(\/.*)?$/];

export function canAccess(role: Role, pathname: string): boolean {
  if (ADMIN_ROUTES.some((r) => r.test(pathname))) return role === "admin";
  if (role === "client") return CLIENT_ROUTES.some((r) => r.test(pathname));
  return true;
}

/** Unknown or missing roles fall back to `fallback` (least privilege in production). */
export function parseRole(value: unknown, fallback: Role): Role {
  return value === "coach" || value === "client" || value === "admin" ? value : fallback;
}
