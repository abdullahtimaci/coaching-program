"use client";

import { useRole } from "./role";

/** Picks pre-rendered content for the current role. Renders nothing while the user is loading. */
export function ByRole({ coach, client }: { coach: React.ReactNode; client: React.ReactNode }) {
  const { role } = useRole();
  if (!role) return null;
  return <>{role === "client" ? client : coach}</>;
}
