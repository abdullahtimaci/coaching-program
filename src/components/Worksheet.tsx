"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { saveWorksheet } from "@/app/(portal)/method/toolkit/[tool]/actions";
import type { Tool } from "@/lib/tools";
import { TOP5_FIXED } from "@/lib/tools";
import { BELIEVER_CHOICES, EMPTY_ANSWERS, MAX_CUSTOM_LENGTH, TIMEFRAME_CHOICES, isCustom, normalizeCustom, sanitize, type Answers } from "@/lib/worksheet";
import type { SaveMode } from "@/lib/worksheet-store";
import { Icon } from "./Icon";
import { ProLogo } from "./ProLogo";
import { ProgressRing } from "./ProgressRing";
import { Eyebrow, Motif } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");
const storageKey = (id: string) => `timaci-ws-${id}`;
const noop = () => () => {};

type Props = { tool: Tool; index: number; mode: SaveMode; initial: Answers; viewingName?: string };

/**
 * Demo mode reads saved answers from this browser once, after hydration
 * (the server render has none), then hands them to the editor as its initial state.
 */
export function Worksheet(props: Props) {
  const raw = useSyncExternalStore(
    noop,
    () => (props.mode === "local" ? readLocal(props.tool.id) : ""),
    () => null,
  );
  if (props.mode !== "local") return <WorksheetEditor {...props} />;
  const initial = raw ? sanitize(props.tool, safeParse(raw)) : EMPTY_ANSWERS;
  return <WorksheetEditor key={raw === null ? "ssr" : "ready"} {...props} initial={initial} />;
}

function readLocal(id: string) {
  try {
    return window.localStorage.getItem(storageKey(id)) ?? "";
  } catch {
    return "";
  }
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

type SaveState = "idle" | "saving" | "saved" | "error";

function WorksheetEditor({ tool, index, mode, initial, viewingName }: Props) {
  const [a, setA] = useState<Answers>(initial);
  const [save, setSave] = useState<{ state: SaveState; error?: string }>({ state: "idle" });
  const [limitMsg, setLimitMsg] = useState("");
  const [draft, setDraft] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  const persist = (next: Answers) => {
    if (mode === "local") {
      try {
        window.localStorage.setItem(storageKey(tool.id), JSON.stringify(next));
      } catch {
        /* storage blocked: answers stay on the page only */
      }
    } else if (mode === "db") {
      setSave({ state: "saving" });
      if (timer.current) clearTimeout(timer.current);
      const mine = ++seq.current;
      timer.current = setTimeout(async () => {
        const res = await saveWorksheet(tool.id, next).catch(() => ({ ok: false as const, error: "Couldn't save. Check your connection." }));
        if (mine !== seq.current) return; // a newer save is on its way
        setSave(res.ok ? { state: "saved" } : { state: "error", error: res.error });
      }, 700);
    }
  };

  const update = (next: Answers) => {
    if (mode === "view") return;
    setA(next);
    persist(next);
  };

  const max = tool.kind === "pick" ? tool.max : undefined;
  const toggle = (item: string | number) => {
    const on = a.sel.includes(item);
    if (!on && max && a.sel.length >= max) {
      setLimitMsg(`You can choose up to ${max}. Unselect one to swap it.`);
      return;
    }
    setLimitMsg("");
    update({ ...a, sel: on ? a.sel.filter((x) => x !== item) : [...a.sel, item] });
  };
  const addCustom = () => {
    const item = normalizeCustom(tool, draft);
    if (!item) return setLimitMsg(`Write between 2 and ${MAX_CUSTOM_LENGTH} characters.`);
    if (a.sel.some((x) => typeof x === "string" && x.toLowerCase() === item.toLowerCase())) {
      setDraft("");
      return setLimitMsg("That one is already on your list.");
    }
    if (max && a.sel.length >= max) return setLimitMsg(`You can choose up to ${max}. Unselect one to add your own.`);
    setLimitMsg("");
    setDraft("");
    update({ ...a, sel: [...a.sel, item] });
  };
  const setText = (k: string, v: string) => update({ ...a, txt: { ...a.txt, [k]: v } });

  const count = tool.kind === "pick" || tool.kind === "kiskii" ? a.sel.length : null;
  const ringOf = tool.kind === "pick" ? (tool.max ?? tool.items.length) : tool.kind === "kiskii" ? tool.steps.length : 1;
  const ringLabel =
    tool.kind === "pick" && tool.max ? (tool.min === tool.max ? `of ${tool.max}` : `of ${tool.min}–${tool.max}`) : tool.kind === "kiskii" ? `of ${tool.steps.length}` : "chosen";

  return (
    <div className="ws">
      <header className="ws-h">
        <div>
          <ProLogo className="ws-logo" />
          <Eyebrow orange>Exercise {pad(index + 1)} · Lesson {pad(tool.lesson)}</Eyebrow>
          <h1 className="h-xl">{tool.name}</h1>
          <div className="ws-full">{tool.full}</div>
          <p className="lede">{tool.intro}</p>
        </div>
        {count !== null && (
          <div className="ws-count" aria-label={`${count} ${ringLabel}`}>
            <ProgressRing value={count / ringOf} size={120} stroke={8} />
            <div className="ws-count-v"><b>{count}</b><span>{ringLabel}</span></div>
          </div>
        )}
      </header>

      <SaveNote mode={mode} save={save} viewingName={viewingName} />
      <Motif />
      <fieldset className="ws-body" disabled={mode === "view"}>

      {tool.kind === "pick" && (
        <>
          <div className="ws-limit" aria-live="polite">{limitMsg}</div>
          <div className="ws-pick">
            {tool.items.map((it) => {
              const on = a.sel.includes(it);
              const full = !on && !!max && a.sel.length >= max;
              return (
                <button key={it} type="button" className={"pk" + (on ? " on" : "")} aria-pressed={on} aria-disabled={full || undefined} onClick={() => toggle(it)}>
                  <span className="pk-b">{on && <Icon name="check" size={12} />}</span>
                  {it}
                </button>
              );
            })}
            {a.sel.filter((x) => isCustom(tool, x)).map((it) => (
              <button key={`own-${it}`} type="button" className="pk on pk-own" aria-pressed onClick={() => toggle(it)}>
                <span className="pk-b"><Icon name="check" size={12} /></span>
                <span>{it}<span className="pk-own-k">Your own</span></span>
              </button>
            ))}
          </div>
          {tool.allowCustom && (
            <form className="ws-add" onSubmit={(e) => { e.preventDefault(); addCustom(); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Missing one? Add your own behavior" aria-label={`Add your own ${tool.name} behavior`} maxLength={MAX_CUSTOM_LENGTH} />
              <button type="submit" className="btn btn-k"><Icon name="plus" size={14} /> Add</button>
            </form>
          )}
          {a.sel.length > 0 && (
            <section className="ws-sum">
              <div className="ws-sum-k">{tool.summary}</div>
              <div className="ws-sum-l">{a.sel.map((s, i) => <span key={String(s)}><em>{pad(i + 1)}</em>{s}</span>)}</div>
              <button type="button" className="lnk" onClick={() => { setLimitMsg(""); update({ ...a, sel: [] }); }}>Clear</button>
            </section>
          )}
        </>
      )}

      {tool.kind === "top5" && (
        <div className="t5-big">
          {TOP5_FIXED.map((x, i) => (
            <div key={x} className="t5-r fixed"><span>{i + 1}</span><div>{x}</div><em>Always included</em></div>
          ))}
          {[3, 4, 5].map((i) => (
            <label key={i} className="t5-r">
              <span>{i}</span>
              <input aria-label={`Need ${i}`} placeholder="Choose from your Relationship Qualities" value={a.txt[`n${i}`] ?? ""} onChange={(e) => setText(`n${i}`, e.target.value)} maxLength={200} />
            </label>
          ))}
          <div className="ws-ask">Ask your partner: <b>“What are the 5 most important qualities you need from me?”</b></div>
        </div>
      )}

      {tool.kind === "timeframe" && (
        <div className="tf-ws">
          {tool.items.map((it) => (
            <div key={it} className="tf-ws-r">
              <label className="tf-ws-k" htmlFor={`tf-${it}`}>When do I want: <b>{it}</b>?</label>
              <input id={`tf-${it}`} value={a.txt[it] ?? ""} placeholder="e.g. within 6 months" onChange={(e) => setText(it, e.target.value)} maxLength={200} />
              <div className="seg seg-sm" role="radiogroup" aria-label={`${it}: non-negotiable or open`}>
                {TIMEFRAME_CHOICES.map((o) => (
                  <button key={o} type="button" role="radio" aria-checked={a.txt[`${it}-n`] === o} className={a.txt[`${it}-n`] === o ? "on" : ""} onClick={() => setText(`${it}-n`, o)}>{o}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tool.kind === "kiskii" && (
        <div className="kk">
          {tool.steps.map((s, i) => {
            const on = a.sel.includes(i);
            return (
              <button key={s.step} type="button" className={"kk-r" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle(i)}>
                <div className="kk-n">Step {i + 1}</div>
                <div><div className="kk-k">{s.step}</div><div className="kk-q">{s.q}</div></div>
                <span className="pk-b">{on && <Icon name="check" size={12} />}</span>
              </button>
            );
          })}
          <div className="ws-ask">If there is no alignment, you do not move forward.</div>
        </div>
      )}

      {tool.kind === "rencya" && (
        <div className="rc">
          {tool.keys.map((r, i) => (
            <div key={r.k} className="rc-c">
              <div className="rc-n">{pad(i + 1)}</div>
              <label className="rc-k" htmlFor={`rc-${i}`}>{r.k}</label>
              <div className="rc-d">{r.d}</div>
              <textarea id={`rc-${i}`} rows={3} placeholder="What is important to me…" value={a.txt[r.k] ?? ""} onChange={(e) => setText(r.k, e.target.value)} maxLength={2000} />
            </div>
          ))}
        </div>
      )}

      {tool.kind === "believer" && (
        <div className="rb" role="radiogroup" aria-label="Timaci identity">
          {BELIEVER_CHOICES.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={a.txt.choice === k} className={"rb-c" + (a.txt.choice === k ? " on" : "")} onClick={() => setText("choice", k)}>
              <Image src="/brand/mark.png" alt="" width={56} height={48} />
              <div className="rb-k">Timaci {k}</div>
              <p>{BELIEVER_COPY[k].d}</p>
              <div className="rb-q">{BELIEVER_COPY[k].q}</div>
            </button>
          ))}
          <div className="ws-ask" style={{ gridColumn: "1 / -1" }}>When you meet someone, ask: <b>“Are you ready, or are you a believer?”</b></div>
        </div>
      )}

      </fieldset>

      <div className="ws-foot">
        <Link href={`/method/curriculum/${tool.lesson}`} className="lnk"><Icon name="book" size={14} /> Open Lesson {pad(tool.lesson)}</Link>
        {/* Entity and form from the ebook ("© 2026 Tanoia LLC") and README ("Timaci Method™ (creator: Anna Goodwin, Tanoia LLC)"). */}
        <span className="mono muted">© 2026 Tanoia LLC · The Timaci Method™ · Anna Goodwin</span>
      </div>
    </div>
  );
}

const BELIEVER_COPY = {
  Ready: {
    d: "I understand the method. I have the knowledge and tools to build a structured relationship.",
    q: "“I’m Timaci Ready: I understand the method and I’m learning to apply it.”",
  },
  Believer: {
    d: "I am committed to having a great relationship. I choose to practice the method and show up consistently.",
    q: "“I’m a Timaci Believer: I’m committed to building a great relationship.”",
  },
} as const;

function SaveNote({ mode, save, viewingName }: { mode: SaveMode; save: { state: SaveState; error?: string }; viewingName?: string }) {
  if (mode === "view") return <div className="ws-save">Viewing {viewingName ?? "your client"}&apos;s answers (read-only).</div>;
  if (mode === "db") {
    const text =
      save.state === "saving" ? "Saving…" : save.state === "saved" ? "Saved to your account" : save.state === "error" ? save.error : "Your answers save automatically to your account.";
    return <div className={"ws-save" + (save.state === "error" ? " err" : "")} aria-live="polite">{save.state === "saved" && <Icon name="check" size={14} />}{text}</div>;
  }
  const NOTES: Record<Exclude<SaveMode, "db" | "view">, string> = {
    local: "Demo mode: answers are saved in this browser only.",
    staff: "Live handout: answers here are not saved. Clients save their own worksheets from their account.",
    off: "Saving isn't set up yet, so answers on this page won't be kept.",
  };
  return <div className="ws-save">{NOTES[mode]}</div>;
}
