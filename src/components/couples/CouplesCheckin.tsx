"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { saveCheckinAction } from "@/app/couples/actions";
import { CHECKIN_QUESTIONS } from "@/lib/couples-data";
import type { Slot } from "@/lib/couples-repo";
import { SampleLabel } from "../SampleLabel";
import { Eyebrow } from "../ui";
import { useLocalJSON } from "../useLocalJSON";
import { other, useCouples } from "./CouplesProvider";

const pad = (n: number) => String(n).padStart(2, "0");
const noop = () => () => {};
const SCALE_LOW = "Not at all";
const SCALE_HIGH = "Very much";
const EMPTY = CHECKIN_QUESTIONS.map(() => 0);
const SAMPLE_THEIRS = [4, 5, 3, 4, 5];

/** First day of the month after `month` (YYYY-MM), e.g. "Jan 1". */
const nextCheckin = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(m === 12 ? y + 1 : y, m % 12, 1)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
};

/** Monthly Check-In: each partner rates 1–5 for themselves; both see both. */
export function CouplesCheckin({ month: serverMonth, initial, completed }: { month?: string; initial?: { mine: number[]; theirs: number[] }; completed?: number }) {
  const { mode, me, names, canEdit } = useCouples();
  // Demo pages are static: read the month from the viewer's clock after hydration.
  const clientMonth = useSyncExternalStore(noop, () => new Date().toISOString().slice(0, 7), () => "2026-01");
  const month = serverMonth ?? clientMonth;
  const [demoMine, setDemoMine] = useLocalJSON<number[]>(`cp-ci-${month}-${me}`, EMPTY);
  const [demoTheirs] = useLocalJSON<number[]>(`cp-ci-${month}-${other(me)}`, EMPTY);
  const [live, setLive] = useState(initial ?? { mine: EMPTY, theirs: EMPTY });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const mine = mode === "demo" ? demoMine : mode === "live" ? live.mine : [5, 4, 4, 3, 5];
  const theirs = mode === "demo" ? demoTheirs : mode === "live" ? live.theirs : SAMPLE_THEIRS;
  const doneCount = completed ?? ([mine, theirs].every((r) => r.every((v) => v >= 1)) ? 1 : 0);

  const rate = (i: number, v: number) => {
    if (!canEdit) return;
    const next = mine.map((x, j) => (j === i ? v : x));
    if (mode === "demo") return setDemoMine(next);
    const prev = live;
    setLive({ ...live, mine: next });
    start(async () => {
      const r = await saveCheckinAction(month, next);
      if (r.ok) { setLive(r.value); setError(""); } else { setLive(prev); setError(r.error); }
    });
  };

  const preview = mode === "preview";
  // Coach preview: the viewer is the coach ("You"), and the partner is a sample person.
  const meLabel = preview ? "You" : `${names[me]} (you)`;
  const who = (s: Slot) => {
    const isMe = s === me;
    const label = isMe && preview ? "You" : names[s];
    return <i className={"av " + (s === "a" ? "av-o" : "cp-av2")} title={label}>{label[0]}</i>;
  };
  const monthLabel = new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div className="cp-pg">
      <section className="cp-ag-h">
        <div>
          <Eyebrow orange>Kiskii™ · Couples edition · {monthLabel}</Eyebrow>
          <h1 className="cp-h1 sm">Monthly Check-In</h1>
          <p className="lede">Kiskii becomes a check-in and update. As life changes, your needs can change. This keeps the relationship strong and clear.</p>
        </div>
        <div className="cp-ag-stats">
          <div><b>{nextCheckin(month)}</b><span>next check-in</span></div>
          <div><b>{doneCount}</b><span>completed</span></div>
        </div>
      </section>
      {error && <div className="form-msg err cp-err" role="alert">{error}</div>}
      <p className="cp-ci-legend"><b>Scale:</b> 1 = {SCALE_LOW} · 5 = {SCALE_HIGH}</p>
      <div className="cp-ci">
        {CHECKIN_QUESTIONS.map((q, i) => (
          <div key={i} className="cp-ci-r">
            <div className="kk-n">{pad(i + 1)}</div>
            <div className="cp-ci-q">{q}</div>
            <div className="cp-ci-s" role="radiogroup" aria-label={`${meLabel}: ${q}`}>
              {who(me)}<span className="cp-ci-who">{meLabel}</span>
              <div className="cp-ci-scale">
                <div className="cp-ci-btns">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button key={v} type="button" role="radio" aria-checked={mine[i] === v} className={mine[i] === v ? "on" : ""}
                      aria-label={v === 1 ? `1, ${SCALE_LOW}` : v === 5 ? `5, ${SCALE_HIGH}` : String(v)}
                      disabled={!canEdit || pending} onClick={() => rate(i, v)}>{v}</button>
                  ))}
                </div>
                <div className="cp-ci-ends" aria-hidden="true"><span>{SCALE_LOW}</span><span>{SCALE_HIGH}</span></div>
              </div>
            </div>
            <div className="cp-ci-s" aria-label={`${names[other(me)]}${preview ? " (sample partner)" : ""}: ${theirs[i] || "not answered"}`}>
              {who(other(me))}<span className="cp-ci-who">{names[other(me)]}</span>
              {preview && <SampleLabel title="Sample partner and ratings, not a real couple" />}
              <span className="cp-ci-vals">{[1, 2, 3, 4, 5].map((v) => <span key={v} className={"cp-ci-v" + (theirs[i] === v ? " on" : "")} aria-hidden="true">{v}</span>)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
