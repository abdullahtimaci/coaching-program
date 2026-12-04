"use client";

import Link from "next/link";
import { GROWTH_ACTIONS, LEAD_STAGES, growLesson, growModule, usd } from "@/lib/grow-data";
import { Icon } from "../Icon";
import { SampleLabel } from "../SampleLabel";
import { Eyebrow } from "../ui";
import { useLocalJSON } from "../useLocalJSON";
import { useLeads } from "./LeadsBoard";
import { useNextPlaybookLesson } from "./Playbook";

const pad = (n: number) => String(n).padStart(2, "0");

/** Sample stats from the leads board, plus this week's actions (this browser). */
export function GrowStats() {
  const [leads] = useLeads();
  const pipe = leads.filter((l) => l.stage !== "enrolled").reduce((a, l) => a + l.val, 0);
  const won = leads.filter((l) => l.stage === "enrolled").reduce((a, l) => a + l.val, 0);
  return (
    <div className="hero-stats">
      <div className="st"><div className="st-v">{leads.filter((l) => l.stage === "new").length}</div><div className="st-k">New inquiries</div></div>
      <div className="st"><div className="st-v">{usd(pipe)}</div><div className="st-k">Open pipeline</div></div>
      <div className="st"><div className="st-v">{usd(won)}</div><div className="st-k">Enrolled this month</div></div>
    </div>
  );
}

export function GrowthActions() {
  const [done, setDone] = useLocalJSON<number[]>("gyp-actions", []);
  return (
    <section className="card">
      <div className="card-h"><h2 className="h-s">This week&apos;s growth actions <SampleLabel text="Sample actions" /></h2><span className="muted sm">{done.length}/{GROWTH_ACTIONS.length} done</span></div>
      <div className="g-acts">
        {GROWTH_ACTIONS.map((a, i) => {
          const on = done.includes(i);
          return (
            <button key={i} type="button" className={"g-act" + (on ? " on" : "")} aria-pressed={on} onClick={() => setDone(on ? done.filter((x) => x !== i) : [...done, i])}>
              <span className="pk-b">{on && <Icon name="check" size={12} />}</span>{a}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ContinuePlaybook() {
  const n = useNextPlaybookLesson();
  const l = growLesson(n)!;
  return (
    <section className="card card-feat">
      <Eyebrow orange>Continue the Playbook</Eyebrow>
      <div className="up-n">Lesson {pad(l.n)} · Module {growModule(l.n)!.id}</div>
      <h2 className="h-l">{l.title}</h2>
      <p className="sub-m">{l.subtitle}</p>
      <div className="up-p">“{l.principle}”</div>
      <Link href={`/grow/playbook/${l.n}`} className="btn btn-k"><Icon name="play" size={14} /> Open lesson</Link>
    </section>
  );
}

/** Enrollment path: the four stages with counts and values from the leads board. */
export function EnrollmentPath() {
  const [leads] = useLeads();
  return (
    <div className="g-funnel">
      {LEAD_STAGES.map((s, i) => {
        const ls = leads.filter((l) => l.stage === s.id);
        return (
          <div key={s.id} className="g-fs">
            <div className="g-fs-n">{pad(i + 1)}</div>
            <div className="g-fs-v">{ls.length}</div>
            <div className="g-fs-k">{s.name}</div>
            <div className="g-fs-usd">{usd(ls.reduce((a, l) => a + l.val, 0))}</div>
            {i < 3 && <div className="g-fs-r">{[67, 75, 60][i]}% →</div>}
          </div>
        );
      })}
    </div>
  );
}
