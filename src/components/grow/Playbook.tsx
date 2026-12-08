"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { markPlaybookLesson } from "@/app/(portal)/grow/actions";
import { Icon } from "../Icon";
import { ProgressRing } from "../ProgressRing";
import { useLocalJSON } from "../useLocalJSON";

/** Sample progress shown in demo mode (as in the design prototype). */
const DEMO_DONE = [1, 2, 3, 4, 5];
const TOTAL = 12;

type Ctx = { done: number[]; toggle: (n: number) => void; pending: boolean; error: string; mode: "demo" | "live" };
const PlaybookCtx = createContext<Ctx>({ done: [], toggle: () => {}, pending: false, error: "", mode: "demo" });
const usePlaybook = () => useContext(PlaybookCtx);

/** Playbook progress: the coach's own record (live) or this browser (demo). */
export function PlaybookProvider({ mode, initial, children }: { mode: "demo" | "live"; initial?: number[]; children: React.ReactNode }) {
  const [local, setLocal] = useLocalJSON<number[]>("gyp-playbook", DEMO_DONE);
  const [live, setLive] = useState<number[]>(initial ?? []);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const done = mode === "live" ? live : local;
  const toggle = (n: number) => {
    const on = !done.includes(n);
    const next = on ? [...done, n].sort((a, b) => a - b) : done.filter((x) => x !== n);
    if (mode === "demo") return setLocal(next);
    setLive(next);
    start(async () => {
      const r = await markPlaybookLesson(n, on);
      if (r.ok) { setLive(r.value); setError(""); }
      else { setLive(done); setError(r.error); }
    });
  };
  return <PlaybookCtx.Provider value={{ done, toggle, pending, error, mode }}>{children}</PlaybookCtx.Provider>;
}

/** "✓ Complete" / "Up next" pill on a Playbook card. */
export function PlaybookPill({ n }: { n: number }) {
  const { done } = usePlaybook();
  const next = Array.from({ length: TOTAL }, (_, i) => i + 1).find((x) => !done.includes(x));
  if (done.includes(n)) return <span className="pill pill-plum">✓ Complete</span>;
  if (n === next) return <span className="pill pill-o">Up next</span>;
  return null;
}

export function PlaybookProgress() {
  const { done } = usePlaybook();
  return (
    <div className="g-prog">
      <ProgressRing value={done.length / TOTAL} size={52} stroke={5} />
      <div><b>{done.length} of {TOTAL}</b><span>lessons complete · Completion badge, not a license requirement</span></div>
    </div>
  );
}

/** Mark-complete button on a Playbook lesson. */
export function PlaybookDoneButton({ n }: { n: number }) {
  const { done, toggle, pending, error } = usePlaybook();
  const isDone = done.includes(n);
  return (
    <>
      <button type="button" className={"btn g-done-btn " + (isDone ? "btn-g" : "btn-k")} onClick={() => toggle(n)} disabled={pending} aria-pressed={isDone}>
        {isDone ? <><Icon name="check" size={14} /> Lesson complete</> : "Mark lesson complete"}
      </button>
      {error && <div className="form-msg err" role="alert">{error}</div>}
    </>
  );
}

/** The next incomplete lesson number (for Growth Home). */
export function useNextPlaybookLesson() {
  const { done } = usePlaybook();
  return Array.from({ length: TOTAL }, (_, i) => i + 1).find((x) => !done.includes(x)) ?? TOTAL;
}
