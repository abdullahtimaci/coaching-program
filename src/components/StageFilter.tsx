"use client";

import { useState } from "react";

const STAGES = ["All", "Single", "Dating", "Couple"] as const;

/** Segmented stage filter over server-rendered table rows. */
export function StageFilter({ title, header, rows, empty = "No clients yet." }: { title: React.ReactNode; header: React.ReactNode; rows: { id: string; stage: string; node: React.ReactNode }[]; empty?: string }) {
  const [stage, setStage] = useState<(typeof STAGES)[number]>("All");
  const shown = rows.filter((r) => stage === "All" || r.stage === stage);
  return (
    <>
      <div className="row-h">
        {title}
        <div className="seg" role="tablist" aria-label="Filter by stage">
          {STAGES.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={stage === s} className={stage === s ? "on" : ""} onClick={() => setStage(s)}>{s}</button>
          ))}
        </div>
      </div>
      <div className="tbl">
        {header}
        {shown.map((r) => <div key={r.id} style={{ display: "contents" }}>{r.node}</div>)}
        {shown.length === 0 && <div className="tbl-empty">{rows.length === 0 ? empty : `No ${stage.toLowerCase()} clients.`}</div>}
      </div>
    </>
  );
}
