"use client";

import { useRole } from "./role";

/** Picks pre-rendered content for the current demo role. */
export function ByRole({ coach, client }: { coach: React.ReactNode; client: React.ReactNode }) {
  const { role } = useRole();
  return <>{role === "client" ? client : coach}</>;
}
