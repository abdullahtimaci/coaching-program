"use client";

import { useRole } from "./role";

/**
 * Marks a coach-facing lead-in hidden from the Client handout.
 * Coaches and admins previewing the handout see the flag; clients see nothing.
 */
export function HandoutFlag({ id, text }: { id: string; text: string }) {
  const { role } = useRole();
  if (role !== "coach" && role !== "admin") return null;
  return (
    <div className="hflag">
      <span className="hflag-k">Hidden from clients · client wording needed</span>
      <span className="hflag-t">{text}</span>
      <span className="hflag-id">{id}</span>
    </div>
  );
}
