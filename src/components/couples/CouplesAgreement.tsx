"use client";

import Image from "next/image";
import { useState } from "react";
import { CP_QUALITIES, DRIT_MAX, RENCYA_STATUS, TOP5_MAX } from "@/lib/couples-data";
import type { Slot } from "@/lib/couples-repo";
import { TOP5_FIXED, toolById } from "@/lib/tools";
import { Icon } from "../Icon";
import { Eyebrow } from "../ui";
import { useCouples } from "./CouplesProvider";

const DRIT = (() => { const t = toolById("drit"); return t?.kind === "pick" ? t.items : []; })();
const RENCYA = (() => { const t = toolById("rencya"); return t?.kind === "rencya" ? t.keys : []; })();
const pad = (n: number) => String(n).padStart(2, "0");
const TABS = [["top5", "Top 5 Needs"], ["drit", "Daily Respect"], ["rencya", "Rencya · 7 Keys"]] as const;

/** Our Timaci Agreement: shared. Each partner edits only their own Top 5 and DRiT; Rencya status is shared. */
export function CouplesAgreement() {
  const { me, names, canEdit, agreement, setMyTop5, setMyDrit, setRencya, error } = useCouples();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("top5");
  const [limit, setLimit] = useState("");
  const shared = agreement.top5.a.filter((x) => agreement.top5.b.includes(x));
  const aligned = RENCYA.filter((r) => agreement.rencya[r.k] === "agree").length;
  const editable = (s: Slot) => canEdit && s === me;

  const toggleIn = (list: string[], item: string, max: number, set: (l: string[]) => void) => {
    if (list.includes(item)) { setLimit(""); return set(list.filter((x) => x !== item)); }
    if (list.length >= max) return setLimit(`You can choose up to ${max}. Unselect one to swap it.`);
    setLimit("");
    set([...list, item]);
  };
  const avatar = (s: Slot) => <i className={"av " + (s === "a" ? "av-o" : "cp-av2")}>{names[s][0]}</i>;

  return (
    <div className="cp-pg">
      <section className="cp-ag-h">
        <div>
          <Eyebrow orange>Your living agreement</Eyebrow>
          <h1 className="cp-h1 sm">Our Timaci Agreement</h1>
          <p className="lede">Everything you build in the program, in one place. Two perspectives, one structure. Revisit it at every monthly Check-In.</p>
        </div>
        <div className="cp-ag-stats">
          <div><b>{shared.length}</b><span>shared Top 5 needs</span></div>
          <div><b>{aligned}/{RENCYA.length}</b><span>Rencya keys aligned</span></div>
        </div>
      </section>
      {error && <div className="form-msg err cp-err" role="alert">{error}</div>}
      <div className="seg cp-ag-tabs" role="tablist" aria-label="Agreement section">
        {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setLimit(""); }}>{l}</button>)}
      </div>
      <div className="ws-limit" aria-live="polite" style={{ margin: "0 0 12px" }}>{limit}</div>

      {tab === "top5" && (
        <div className="cp-t5">
          {(["a", "b"] as const).map((s) => (
            <div key={s} className={`cp-t5-c cp-ref-${s}`}>
              <div className="cp-t5-who">{avatar(s)}{names[s]}&apos;s Top 5{s === me && canEdit && <em>you</em>}</div>
              <ol className="t5">
                {TOP5_FIXED.map((t, i) => <li key={t}><span>{i + 1}</span>{t}<em>fixed</em></li>)}
                {[0, 1, 2].map((i) => {
                  const v = agreement.top5[s][i];
                  return <li key={i} className={v && shared.includes(v) ? "cp-sh" : v ? "" : "empty"}><span>{i + 3}</span>{v || "Choose below"}{v && shared.includes(v) && <em>shared</em>}</li>;
                })}
              </ol>
              <div className="cp-q">
                {CP_QUALITIES.map((q) => {
                  const on = agreement.top5[s].includes(q);
                  return (
                    <button key={q} type="button" className={"chip" + (on ? " cp-on" : "")} aria-pressed={on} disabled={!editable(s)}
                      onClick={() => toggleIn(agreement.top5[s], q, TOP5_MAX, setMyTop5)}>{q}</button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="cp-mid">
            <Image src="/brand/mark-white.png" alt="" width={52} height={45} />
            <div className="cp-mid-k">Shared</div>
            {["Home Chemistry", "Daily Respect", ...shared].map((x) => <div key={x} className="cp-mid-i">{x}</div>)}
          </div>
        </div>
      )}

      {tab === "drit" && (
        <div className="cp-drit">
          <div className="cp-drit-h"><span></span><span>{avatar("a")}<b>{names.a} needs</b></span><span>{avatar("b")}<b>{names.b} needs</b></span></div>
          {DRIT.map((d) => {
            const a = agreement.drit.a.includes(d), b = agreement.drit.b.includes(d);
            return (
              <div key={d} className={"cp-dr" + (a && b ? " both" : "")}>
                <span>{d}{a && b && <span className="pill pill-o">both</span>}</span>
                {(["a", "b"] as const).map((s) => {
                  const on = s === "a" ? a : b;
                  return (
                    <button key={s} type="button" className={"pk-b" + (on ? ` on-${s}` : "")} role="checkbox" aria-checked={on}
                      aria-label={`${names[s]}: ${d}`} disabled={!editable(s)} onClick={() => toggleIn(agreement.drit[s], d, DRIT_MAX, setMyDrit)}>
                      {on && <Icon name="check" size={12} />}
                    </button>
                  );
                })}
              </div>
            );
          })}
          <div className="cp-dr-f mono">{names.a}: {agreement.drit.a.length}/{DRIT_MAX} · {names.b}: {agreement.drit.b.length}/{DRIT_MAX} · choose 5–7 each</div>
        </div>
      )}

      {tab === "rencya" && (
        <div className="cp-rc">
          {RENCYA.map((r, i) => {
            const st = agreement.rencya[r.k] ?? "open";
            return (
              <div key={r.k} className={`cp-rc-c st-${st}`}>
                <div className="rc-n">{pad(i + 1)}</div>
                <div className="rc-k">{r.k}</div>
                <div className="rc-d">{r.d}</div>
                <div className="seg seg-sm" role="radiogroup" aria-label={`${r.k} status`}>
                  {RENCYA_STATUS.map((s) => (
                    <button key={s.id} type="button" role="radio" aria-checked={st === s.id} className={st === s.id ? "on" : ""} disabled={!canEdit} onClick={() => setRencya(r.k, s.id)}>{s.label}</button>
                  ))}
                </div>
              </div>
            );
          })}
          <div className="cp-rc-tip"><b>The Rencya Date:</b> Light a candle, pour tea or wine, and take turns. You don&apos;t need instant agreement, just the willingness to listen, adapt and stay in conversation.</div>
        </div>
      )}
    </div>
  );
}
