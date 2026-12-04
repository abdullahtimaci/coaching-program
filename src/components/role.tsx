"use client";

// Current user's role, from one of two sources:
// - Clerk (when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is set): role = user.publicMetadata.role.
//   Route access is enforced server-side in src/proxy.ts; this only drives the UI.
// - Demo mode (no Clerk keys): a sidebar switch stored in localStorage. Not access control.
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { canAccess, parseRole, type Role } from "@/lib/access";
import { CLERK_ENABLED } from "@/lib/auth-config";
import { ComingSoon, type Crumb } from "./ui";

export { ROLES, type Role } from "@/lib/access";

export type Me = { name: string; initials: string };

type RoleState = {
  /** null while Clerk is still loading the user */
  role: Role | null;
  mode: "demo" | "clerk";
  /** Demo mode only */
  setRole?: (r: Role) => void;
  /** Signed-in user (Clerk mode only) */
  me?: Me;
};

const RoleContext = createContext<RoleState>({ role: "coach", mode: "demo" });
export const useRole = () => useContext(RoleContext);

/* ---------- Demo mode ---------- */

const KEY = "timaci-demo-role";
const EVENT = "timaci-role-change";

function readDemoRole(): Role {
  try {
    return parseRole(window.localStorage.getItem(KEY), "coach");
  } catch {
    return "coach";
  }
}

function subscribeDemoRole(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function DemoRoleProvider({ children }: { children: React.ReactNode }) {
  const role = useSyncExternalStore(subscribeDemoRole, readDemoRole, () => "coach" as Role);
  const setRole = useCallback((r: Role) => {
    try {
      window.localStorage.setItem(KEY, r);
    } catch {
      /* storage blocked: the switch just won't persist */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return <RoleContext.Provider value={{ role, mode: "demo", setRole }}>{children}</RoleContext.Provider>;
}

/* ---------- Clerk mode ---------- */

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

function ClerkRoleProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, user } = useUser();
  const role = isLoaded && user ? parseRole(user.publicMetadata?.role, "client") : null;
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "";
  const me = user ? { name, initials: initialsOf(user.fullName || name) } : undefined;
  return <RoleContext.Provider value={{ role, mode: "clerk", me }}>{children}</RoleContext.Provider>;
}

export const RoleProvider = CLERK_ENABLED ? ClerkRoleProvider : DemoRoleProvider;

/* ---------- Gate ---------- */

/** Shows the page only if the current role may open this route (rules in src/lib/access.ts). */
export function RoleGate({ crumbs, children }: { crumbs: Crumb[]; children: React.ReactNode }) {
  const { role } = useRole();
  const pathname = usePathname();
  if (!role) return null;
  if (canAccess(role, pathname)) return <>{children}</>;
  const adminOnly = canAccess("coach", pathname) === false;
  return (
    <ComingSoon crumbs={crumbs} eyebrow="Not available" title={adminOnly ? "This area is for admins." : "This area is for coaches."}>
      You are signed in as {role === "admin" ? "an admin" : `a ${role}`}.
    </ComingSoon>
  );
}
