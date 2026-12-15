"use client";

import { useRole } from "./role";

/**
 * Marks a coach-facing line hidden from the Client handout.
 * Coaches and admins previewing the handout see the flag; clients see nothing.
 */
const LABEL = {
  "lead-in": "Hidden from clients · coach lead-in",
  objective: "Hidden from clients · coach-facing objective",
  evaluation: "Hidden from clients · coach evaluation prompt",
} as const;

export function HandoutFlag({ id, text, reason }: { id: string; text: string; reason: keyof typeof LABEL }) {
  const { role } = useRole();
  if (role !== "coach" && role !== "admin") return null;
  return (
    <div className="hflag">
      <span className="hflag-k">{LABEL[reason]} · client wording needed</span>
      <span className="hflag-t">{text}</span>
      <span className="hflag-id">{id}</span>
    </div>
  );
}
