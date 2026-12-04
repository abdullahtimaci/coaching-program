"use client";

import Image from "next/image";
import Link from "next/link";
import { CP_LESSONS, CP_MODULES } from "@/lib/couples-data";
import { Icon } from "../Icon";
import { ProgressRing } from "../ProgressRing";
import { Eyebrow } from "../ui";
import { useCouples } from "./CouplesProvider";

const pad = (n: number) => String(n).padStart(2, "0");

export function DraftNoteCouples() {
  return (
    <div className="cp-draft">
      <b>Proposed draft.</b> This curriculum is proposed for Timaci to review: built from the Timaci Method, Rencya (ebook
      Ch. 7), Top 5 Needs (Ch. 3) and coach Lessons 15–20.
    </div>
  );
}

export function CouplesHome() {
  const { done, error } = useCouples();
  const next = CP_LESSONS.find((l) => !done.includes(l.n)) ?? CP_LESSONS[0];
  return (
    <div className="cp-pg">
      {error && <div className="form-msg err cp-err" role="alert">{error}</div>}
      <section className="cp-hero">
        <div>
          <Eyebrow orange>The Timaci Method™ · For Couples</Eyebrow>
          <h1 className="cp-h1">Two hearts.<br /><span className="grad-t">One structure.</span></h1>
          <p className="lede">A 24-lesson program for couples who want to stop guessing and start aligning. Do it together, once a week, at your Timaci Date.</p>
          <div className="cp-hero-cta">
            <Link href={`/couples/lesson/${next.n}`} className="btn btn-p"><Icon name="play" size={14} /> {done.length ? "Continue" : "Start"}: Lesson {pad(next.n)}</Link>
            <div className="cp-meta"><b>6 modules</b> · 24 lessons · ~12 weeks</div>
          </div>
        </div>
        <div className="cp-hero-r">
          <div className="cp-mark"><Image src="/brand/mark.png" alt="Two hearts forming an 8" width={388} height={332} /></div>
          <div className="cp-prog">
            <ProgressRing value={done.length / CP_LESSONS.length} size={64} stroke={6} />
            <div><b>{done.length} of {CP_LESSONS.length}</b><span>lessons completed together</span></div>
          </div>
        </div>
      </section>

      <DraftNoteCouples />

      <section className="cp-mods">
        {CP_MODULES.map((m) => {
          const ls = CP_LESSONS.filter((l) => l.module === m.id);
          const d = ls.filter((l) => done.includes(l.n)).length;
          return (
            <div key={m.id} className="cp-mod">
              <div className="cp-mod-h">
                <div className="cp-mod-n" style={{ background: m.color }}>{m.id}</div>
                <div><h2 className="h-m">{m.name}</h2><div className="muted sm">{m.sub}</div></div>
                <div className="cp-mod-c mono">{d}/{ls.length}</div>
              </div>
              <div className="cp-ls">
                {ls.map((l) => {
                  const isDone = done.includes(l.n);
                  return (
                    <Link key={l.n} href={`/couples/lesson/${l.n}`} className={"cp-l" + (isDone ? " done" : "")}>
                      <span className="cp-l-n" aria-label={isDone ? "Completed" : undefined}>{isDone ? <Icon name="check" size={13} /> : pad(l.n)}</span>
                      <span className="cp-l-t"><b>{l.title}</b><em>{l.subtitle}</em></span>
                      <span className="cp-l-tool">{l.tool}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
