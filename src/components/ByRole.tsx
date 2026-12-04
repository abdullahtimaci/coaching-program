"use client";

import { useRole } from "./role";

/** Picks pre-rendered content for the current role. Renders nothing while the user is loading. */
export function ByRole({ coach, client }: { coach: React.ReactNode; client: React.ReactNode }) {
  const { role } = useRole();
  if (!role) return null;
  return <>{role === "client" ? client : coach}</>;
}

/** The signed-in user's first name (Clerk mode), else the fallback. */
export function ViewerFirstName({ fallback }: { fallback: string }) {
  const { me } = useRole();
  return <>{me?.name.split(" ")[0] || fallback}</>;
}
