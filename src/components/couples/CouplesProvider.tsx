"use client";

import { createContext, useContext, useState, useTransition } from "react";
import { setDoneAction, setDritAction, setRencyaAction, setTop5Action } from "@/app/couples/actions";
import type { Agreement, Slot } from "@/lib/couples-repo";
import { toolById } from "@/lib/tools";
import { useLocalJSON } from "../useLocalJSON";

export type CouplesMode = "demo" | "live" | "preview";

const DRIT = (() => { const t = toolById("drit"); return t?.kind === "pick" ? t.items : []; })();

/** Sample couple for demo mode and the coach preview (from the design prototype). */
export const SAMPLE_NAMES: Record<Slot, string> = { a: "Priya", b: "Owen" };
export const SAMPLE_AGREEMENT: Agreement = {
  top5: { a: ["Trust", "Playfulness", "Shared vision"], b: ["Stability", "Trust", "Quality time"] },
  drit: { a: [2, 3, 6, 11, 12, 19].map((i) => DRIT[i]), b: [3, 4, 8, 11, 20, 26].map((i) => DRIT[i]) },
  rencya: { Sex: "open", Children: "agree", Money: "differ", Schedule: "agree", Lifestyle: "agree", "Other People": "open", "End Agreements": "open" },
};
export const SAMPLE_DONE = [1, 2, 3];

type Ctx = {
  mode: CouplesMode;
  /** The viewing partner's slot (demo: chosen with the "viewing as" switch) */
  me: Slot;
  names: Record<Slot, string>;
  canEdit: boolean;
  done: number[];
  toggleDone: (n: number) => void;
  agreement: Agreement;
  setMyTop5: (list: string[]) => void;
  setMyDrit: (list: string[]) => void;
  setRencya: (key: string, status: string) => void;
  setMe?: (s: Slot) => void;
  error: string;
  pending: boolean;
};

const CouplesCtx = createContext<Ctx | null>(null);
export const useCouples = () => {
  const c = useContext(CouplesCtx);
  if (!c) throw new Error("useCouples outside CouplesProvider");
  return c;
};
export const other = (s: Slot): Slot => (s === "a" ? "b" : "a");

export function CouplesProvider({ mode, me: liveMe, names: liveNames, initialDone, initialAgreement, children }: {
  mode: CouplesMode;
  me?: Slot;
  names?: Record<Slot, string>;
  initialDone?: number[];
  initialAgreement?: Agreement;
  children: React.ReactNode;
}) {
  const [demoMe, setDemoMe] = useLocalJSON<Slot>("cp-demo-me", "a");
  const [demoDone, setDemoDone] = useLocalJSON<number[]>("cp-done", SAMPLE_DONE);
  const [demoAg, setDemoAg] = useLocalJSON<Agreement>("cp-agreement", SAMPLE_AGREEMENT);
  const [liveDone, setLiveDone] = useState(initialDone ?? []);
  const [liveAg, setLiveAg] = useState<Agreement>(initialAgreement ?? { top5: { a: [], b: [] }, drit: { a: [], b: [] }, rencya: {} });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const me: Slot = mode === "demo" ? demoMe : mode === "live" ? liveMe ?? "a" : "a";
  const names = mode === "live" && liveNames ? liveNames : SAMPLE_NAMES;
  const done = mode === "demo" ? demoDone : mode === "live" ? liveDone : SAMPLE_DONE;
  const agreement = mode === "demo" ? demoAg : mode === "live" ? liveAg : SAMPLE_AGREEMENT;

  /** Optimistic update; in live mode the server's answer wins (or the change is undone). */
  const commit = <T,>(setLocal: (v: T) => void, setLiveState: (v: T) => void, next: T, prev: T, call: () => Promise<{ ok: true; value: T } | { ok: false; error: string }>) => {
    if (mode === "preview") return;
    if (mode === "demo") return setLocal(next);
    setLiveState(next);
    start(async () => {
      const r = await call();
      if (r.ok) { setLiveState(r.value); setError(""); }
      else { setLiveState(prev); setError(r.error); }
    });
  };

  const toggleDone = (n: number) => {
    const on = !done.includes(n);
    const next = on ? [...done, n].sort((a, b) => a - b) : done.filter((x) => x !== n);
    commit(setDemoDone, setLiveDone, next, done, () => setDoneAction(n, on));
  };
  const withMine = (field: "top5" | "drit", list: string[]): Agreement => ({ ...agreement, [field]: { ...agreement[field], [me]: list } });
  const setMyTop5 = (list: string[]) => commit(setDemoAg, setLiveAg, withMine("top5", list), agreement, () => setTop5Action(list));
  const setMyDrit = (list: string[]) => commit(setDemoAg, setLiveAg, withMine("drit", list), agreement, () => setDritAction(list));
  const setRencya = (key: string, status: string) =>
    commit(setDemoAg, setLiveAg, { ...agreement, rencya: { ...agreement.rencya, [key]: status } }, agreement, () => setRencyaAction(key, status));

  return (
    <CouplesCtx.Provider value={{
      mode, me, names, canEdit: mode !== "preview", done, toggleDone, agreement, setMyTop5, setMyDrit, setRencya,
      setMe: mode === "demo" ? setDemoMe : undefined, error, pending,
    }}>
      {children}
    </CouplesCtx.Provider>
  );
}
