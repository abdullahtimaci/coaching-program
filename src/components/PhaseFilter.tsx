"use client";

import { useState } from "react";

type PhaseSection = { id: string; label: string; node: React.ReactNode };

/** Segmented phase filter. Sections are rendered on the server and passed in. */
export function PhaseFilter({ sections }: { sections: PhaseSection[] }) {
  const [phase, setPhase] = useState("all");
  return (
    <>
      <div className="seg" role="tablist" aria-label="Filter by phase">
        <button type="button" role="tab" aria-selected={phase === "all"} className={phase === "all" ? "on" : ""} onClick={() => setPhase("all")}>
          All phases
        </button>
        {sections.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={phase === s.id} className={phase === s.id ? "on" : ""} onClick={() => setPhase(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      {sections.filter((s) => phase === "all" || s.id === phase).map((s) => (
        <div key={s.id} style={{ display: "contents" }}>{s.node}</div>
      ))}
    </>
  );
}
