"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { saveReflectionAction } from "@/app/couples/actions";
import { cpLesson, cpModule, toolRoute, CP_LESSONS } from "@/lib/couples-data";
import type { Slot } from "@/lib/couples-repo";
import { Icon } from "../Icon";
import { Eyebrow, Motif } from "../ui";
import { useLocalJSON } from "../useLocalJSON";
import { DraftLabel } from "./CouplesHome";
import { other, useCouples } from "./CouplesProvider";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One lesson. Reflections are private: the viewer edits only their own; the partner's card
 * shows only whether they've written one. In live mode the partner's text never reaches
 * this browser (see src/lib/couples-repo.ts); `partnerWrote` is a boolean from the server.
 */
export function CouplesLesson({ n, ownInitial, partnerWrote }: { n: number; ownInitial?: string; partnerWrote?: boolean }) {
  const { mode, me, names, canEdit, done, toggleDone } = useCouples();
  const l = cpLesson(n)!;
  const m = cpModule(l.module)!;
  const isDone = done.includes(n);
  const route = toolRoute(l.tool);

  // Mark complete + Back/Next: in the side panel on desktop, right after the title on phones.
  const why = "Coach preview: only the two partners can mark a lesson complete.";
  const actions = (where: "m" | "side") => (
    <>
      <button type="button" className={"btn " + (isDone ? "btn-g" : "btn-k")} onClick={() => toggleDone(n)} disabled={!canEdit} aria-pressed={isDone}
        title={canEdit ? undefined : why} aria-describedby={canEdit ? undefined : `cp-why-${where}`}>
        {isDone ? <><Icon name="check" size={14} /> Completed together</> : "Mark complete, together"}
      </button>
      {!canEdit && <p id={`cp-why-${where}`} className="cp-why">{why}</p>}
      <div className="ls-nav">
        {n > 1 && <Link href={`/couples/lesson/${n - 1}`} aria-label={`Back to lesson ${n - 1}`}><Icon name="back" size={14} /> {pad(n - 1)}</Link>}
        {n < CP_LESSONS.length && <Link href={`/couples/lesson/${n + 1}`} className="next" aria-label={`Next: lesson ${n + 1}`}>{pad(n + 1)} <Icon name="arrow" size={14} /></Link>}
      </div>
    </>
  );

  return (
    <div className="cp-pg">
      <Link href="/couples" className="cp-back"><Icon name="back" size={16} /> All lessons</Link>
      <section className="cp-lh">
        <div className="cp-lh-n" style={{ color: m.color }} aria-hidden="true">{pad(n)}</div>
        <div>
          <Eyebrow orange>Module {m.id} · {m.name}</Eyebrow>
          <h1 className="cp-h1 sm"><span className="sr-only">Lesson {n}: </span>{l.title}</h1>
          <div className="ls-sub-t">{l.subtitle}</div>
          <DraftLabel n={n} />
        </div>
      </section>

      {/* Phones: actions right after the title, kept visible under the header while reading. */}
      <div className="cp-actions-m" role="group" aria-label="Lesson actions">{actions("m")}</div>

      {/* No video exists yet: a labelled placeholder, nothing that looks playable. */}
      <div className="cp-video" role="note" aria-label="Lesson video not available yet"><b>Video coming soon</b><span>Placeholder · no lesson video yet</span></div>

      <div className="cp-lgrid">
        <div className="cp-lmain">
          <section className="ls-sec">
            <div className="ls-sec-h"><span className="ls-sec-n">01</span><h2 className="h-m">What you&apos;ll do</h2></div>
            <p className="ls-p ls-obj">{l.objective}</p>
          </section>

          <section className="ls-sec">
            <div className="ls-sec-h"><span className="ls-sec-n">02</span><h2 className="h-m">Reflect separately</h2></div>
            <p className="muted" style={{ marginBottom: 14 }}>Write privately first. Your partner can&apos;t see what you write. You&apos;ll share at your Timaci Date.</p>
            {mode === "preview" ? (
              <div className="cp-ref cp-ref-private">
                <span>Private to each partner</span>
                <p>Each partner writes their own reflection here. Reflections are private: the other partner can&apos;t read them, and they aren&apos;t shown to coaches.</p>
              </div>
            ) : (
              <div className="cp-two">
                {mode === "demo"
                  ? <DemoReflection n={n} me={me} names={names} />
                  : <LiveReflection n={n} me={me} names={names} ownInitial={ownInitial ?? ""} partnerWrote={Boolean(partnerWrote)} />}
              </div>
            )}
          </section>

          <section className="ls-sec">
            <div className="ls-sec-h"><span className="ls-sec-n">03</span><h2 className="h-m">Together, at your Timaci Date</h2></div>
            <div className="cp-tog"><Image src="/brand/mark.png" alt="" width={44} height={38} /><p>{l.together}</p></div>
          </section>

          <section className="principle">
            <Image src="/brand/mark.png" alt="" width={64} height={55} />
            <Eyebrow orange>The shift</Eyebrow>
            <div className="cp-shift"><span>{l.shift[0]}</span><Icon name="arrow" size={20} /><b>{l.shift[1]}</b></div>
            <Motif />
          </section>
        </div>

        <aside className="cp-side">
          <div className="cp-side-c">
            <div className="ls-tool-k">This lesson&apos;s tool</div>
            <div className="ls-tool-n">{l.tool}</div>
            {route && <Link href={route} className="lnk" style={{ marginTop: 10 }}>Open in {route.endsWith("checkin") ? "Monthly Check-In" : "Our Agreement"} <Icon name="arrow" size={14} /></Link>}
          </div>
          <div className="cp-side-actions">{actions("side")}</div>
        </aside>
      </div>
    </div>
  );
}

function OwnCard({ slot, name, children }: { slot: Slot; name: string; children: React.ReactNode }) {
  return (
    <label className={`cp-ref cp-ref-${slot}`}>
      <span><i className={"av " + (slot === "a" ? "av-o" : "cp-av2")}>{name[0]}</i>{name} (you)</span>
      {children}
    </label>
  );
}

function PartnerCard({ slot, name, wrote }: { slot: Slot; name: string; wrote: boolean }) {
  return (
    <div className={`cp-ref cp-ref-${slot} cp-ref-private`} aria-label={`${name}'s reflection is private`}>
      <span><i className={"av " + (slot === "a" ? "av-o" : "cp-av2")}>{name[0]}</i>{name}</span>
      <p>{name}&apos;s reflection is private. You&apos;ll hear it at your Timaci Date.</p>
      <span className="cp-ref-status">{wrote ? <><Icon name="check" size={14} /> {name} has written theirs</> : `${name} hasn't written yet`}</span>
    </div>
  );
}

/** Demo: each partner's text is kept under their own key; the other card shows status only. */
function DemoReflection({ n, me, names }: { n: number; me: Slot; names: Record<Slot, string> }) {
  const [mine, setMine] = useLocalJSON<string>(`cp-ref-${n}-${me}`, "");
  const [theirs] = useLocalJSON<string>(`cp-ref-${n}-${other(me)}`, "");
  return (
    <>
      <OwnCard slot={me} name={names[me]}>
        <textarea rows={5} placeholder="What comes up for you…" value={mine} maxLength={5000} onChange={(e) => setMine(e.target.value)} />
      </OwnCard>
      <PartnerCard slot={other(me)} name={names[other(me)]} wrote={theirs.trim().length > 0} />
    </>
  );
}

/** Live: own text from the server, autosaved; partner status is a boolean from the server. */
function LiveReflection({ n, me, names, ownInitial, partnerWrote }: { n: number; me: Slot; names: Record<Slot, string>; ownInitial: string; partnerWrote: boolean }) {
  const [text, setText] = useState(ownInitial);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);
  const onChange = (v: string) => {
    setText(v);
    setStatus("Saving…");
    if (timer.current) clearTimeout(timer.current);
    const mine = ++seq.current;
    timer.current = setTimeout(async () => {
      const r = await saveReflectionAction(n, v).catch(() => ({ ok: false as const, error: "Couldn't save. Check your connection." }));
      if (mine === seq.current) setStatus(r.ok ? "Saved privately" : r.error);
    }, 700);
  };
  return (
    <>
      <OwnCard slot={me} name={names[me]}>
        <textarea rows={5} placeholder="What comes up for you…" value={text} maxLength={5000} onChange={(e) => onChange(e.target.value)} />
        <span className="cp-ref-save" aria-live="polite">{status || "Only you can see this."}</span>
      </OwnCard>
      <PartnerCard slot={other(me)} name={names[other(me)]} wrote={partnerWrote} />
    </>
  );
}
