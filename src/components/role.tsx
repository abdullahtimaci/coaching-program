"use client";

// Demo role switch (coach / client / admin). Stored in localStorage only.
// This is NOT access control: real auth and server-side role checks come later.
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { ComingSoon, type Crumb } from "./ui";

export type Role = "coach" | "client" | "admin";
export const ROLES: Role[] = ["coach", "client", "admin"];

const KEY = "timaci-demo-role";
const EVENT = "timaci-role-change";

function read(): Role {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "client" || v === "admin" ? v : "coach";
  } catch {
    return "coach";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void }>({ role: "coach", setRole: () => {} });

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const role = useSyncExternalStore(subscribe, read, () => "coach" as Role);
  const setRole = useCallback((r: Role) => {
    try {
      window.localStorage.setItem(KEY, r);
    } catch {
      /* storage blocked: the switch just won't persist */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export const useRole = () => useContext(RoleContext);

/** Hides coach/admin screens from the client role. */
export function RoleGate({ allow, crumbs, children }: { allow: Role[]; crumbs: Crumb[]; children: React.ReactNode }) {
  const { role } = useRole();
  if (allow.includes(role)) return <>{children}</>;
  return (
    <ComingSoon crumbs={crumbs} eyebrow="Not available" title={allow.includes("coach") ? "This area is for coaches." : "This area is for admins."}>
      You are viewing the portal as {role === "admin" ? "an admin" : `a ${role}`}. Switch the demo role in the sidebar to see this screen.
    </ComingSoon>
  );
}
