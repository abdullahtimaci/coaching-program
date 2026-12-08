"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LEAD_STAGES, SAMPLE_LEADS, usd, type Lead, type LeadStage } from "@/lib/grow-data";
import { Icon } from "../Icon";
import { Eyebrow, Pill } from "../ui";
import { clearLocalJSON, useLocalJSON } from "../useLocalJSON";

export const LEADS_KEY = "gyp-leads-v2";

const NEXT_STEP: Record<LeadStage, string> = {
  new: "Reply within 2 hours with two Strategy Session times (Lesson 05).",
  booked: "Run the Strategy Session: open, diagnose, reveal, recommend, close (Lesson 04).",
  proposal: "Day-3 follow-up: share the Time Frame worksheet and remind them the credit ends Friday (Lesson 09).",
  enrolled: "Invite them from Clients so they can start Lesson 01 of the Method.",
};

/** The sample leads board (this browser only) until leads come from GoHighLevel. */
export function useLeads() {
  return useLocalJSON<Lead[]>(LEADS_KEY, SAMPLE_LEADS);
}

/** Four-column pipeline: drag cards between stages, or open one and move it from the drawer. */
export function LeadsBoard() {
  const [leads, setLeads] = useLeads();
  const [openId, setOpenId] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<LeadStage | null>(null);
  const sel = leads.find((l) => l.id === openId);
  const move = (id: string, stage: LeadStage) => setLeads(leads.map((l) => (l.id === id ? { ...l, stage } : l)));
  const nextStage = (s: LeadStage) => LEAD_STAGES[LEAD_STAGES.findIndex((x) => x.id === s) + 1];

  useEffect(() => {
    if (!sel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel]);

  return (
    <>
      <div className="row-h">
        <div>
          <Eyebrow orange>Enrollment pipeline</Eyebrow>
          <h1 className="h-l">Leads</h1>
          <p className="muted" style={{ marginTop: 6 }}>Drag a card to move it to the next stage, or open it. Enrolled clients move into your Method client list.</p>
        </div>
        <button type="button" className="btn btn-g" onClick={() => { clearLocalJSON(LEADS_KEY); setOpenId(null); }}>Reset demo</button>
      </div>
      <div className="kb">
        {LEAD_STAGES.map((s) => {
          const ls = leads.filter((l) => l.stage === s.id);
          return (
            <div key={s.id} className={"kb-col" + (drag && over === s.id ? " kb-drop" : "")} data-stage={s.id}
              onDragOver={(e) => { e.preventDefault(); setOver(s.id); }}
              onDragLeave={() => setOver((o) => (o === s.id ? null : o))}
              onDrop={(e) => { e.preventDefault(); const id = drag ?? e.dataTransfer.getData("text/plain"); if (id) move(id, s.id); setDrag(null); setOver(null); }}>
              <div className="kb-h"><span>{s.name}</span><b>{ls.length}</b></div>
              <div className="kb-sum mono">{usd(ls.reduce((a, l) => a + l.val, 0))}</div>
              {ls.map((l) => (
                <button key={l.id} type="button" draggable className={"kb-c" + (s.id === "enrolled" ? " won" : "")} data-lead={l.id}
                  onDragStart={(e) => { setDrag(l.id); e.dataTransfer.setData("text/plain", l.id); }}
                  onDragEnd={() => { setDrag(null); setOver(null); }}
                  onClick={() => setOpenId(l.id)}>
                  <div className="kb-c-t"><b>{l.name}</b><span className="mono">{l.age}</span></div>
                  <div className="kb-c-s">{l.src}</div>
                  <div className="kb-c-n">{l.note}</div>
                  <div className="kb-c-f"><Pill tone={s.id === "enrolled" ? "plum" : "o"}>{l.pkg}</Pill><span className="mono">{usd(l.val)}</span></div>
                </button>
              ))}
            </div>
          );
        })}
      </div>

      {sel && (
        <div className="drw-bg" onClick={() => setOpenId(null)}>
          <aside className="drw" role="dialog" aria-modal="true" aria-label={sel.name} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="drw-x" aria-label="Close" onClick={() => setOpenId(null)}><Icon name="close" /></button>
            <Eyebrow orange>{sel.src}</Eyebrow>
            <h2 className="h-l">{sel.name}</h2>
            <div className="drw-r"><span>Stage</span><b>{LEAD_STAGES.find((s) => s.id === sel.stage)!.name}</b></div>
            <div className="drw-r"><span>Interested in</span><b>{sel.pkg} · {usd(sel.val)}</b></div>
            <blockquote className="ls-q" style={{ marginTop: 18 }}>{sel.note}</blockquote>
            <div className="drw-k">Suggested next step</div>
            <p className="muted">{NEXT_STEP[sel.stage]}</p>
            <div className="drw-a">
              {nextStage(sel.stage) && (
                <button type="button" className="btn btn-k" onClick={() => move(sel.id, nextStage(sel.stage)!.id)}>
                  Move to {nextStage(sel.stage)!.name} <Icon name="arrow" size={14} />
                </button>
              )}
              {sel.stage === "enrolled" && <Link href="/method/clients" className="btn btn-k">Open in Method Clients <Icon name="arrow" size={14} /></Link>}
              <Link href="/grow/scripts" className="btn btn-g">Open scripts</Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
