import Link from "next/link";
import { Icon } from "./Icon";
import { ProgressRing } from "./ProgressRing";
import { Eyebrow } from "./ui";
import { LESSONS, TOOLS, lessonByN, pad } from "@/lib/method";
import { TOP5_FIXED, toolById } from "@/lib/tools";
import { STATUS_LABEL, type ToolStatus } from "@/lib/worksheet";

export type ProfileData = {
  name: string;
  initials: string;
  stage: string;
  identity: string;
  note: string | null;
  lesson: number;
  top5: string[];
  drit: { text: string; own?: boolean }[];
  gifts: string[];
  /** One per Time Frame row */
  timeframe: string[];
  tools: Record<string, ToolStatus>;
};

export const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Client profile layout, shared by the sample and live versions. */
export function ProfileView({ p, toolHref, side, banner }: {
  p: ProfileData;
  toolHref: (toolId: string) => string;
  side?: React.ReactNode;
  banner?: React.ReactNode;
}) {
  const l = lessonByN(p.lesson)!;
  const timeframe = toolById("timeframe");
  return (
    <div className="pg-in">
      {banner}
      <section className="cl-hero">
        <div className="av av-xl">{p.initials}</div>
        <div className="cl-hero-m">
          <Eyebrow orange>{p.stage} · Timaci {p.identity}</Eyebrow>
          <h1 className="h-l">{p.name}</h1>
          {p.note && <p className="muted">{p.note}</p>}
        </div>
        <div className="cl-ring">
          <ProgressRing value={p.lesson / LESSONS.length} size={96} stroke={7} />
          <div className="cl-ring-v"><b>{p.lesson}</b><span>of {LESSONS.length}</span></div>
        </div>
      </section>

      <div className="grid-2 g-wide">
        <div className="col">
          <section className="card">
            <div className="card-h"><h2 className="h-s">The Timaci Profile</h2><span className="muted sm">Built across Lessons 1–8</span></div>
            <div className="prof">
              <div className="prof-b">
                <div className="prof-k">Top 5 Needs</div>
                <ol className="t5">
                  {TOP5_FIXED.map((t, i) => <li key={t}><span>{i + 1}</span>{t}<em>fixed</em></li>)}
                  {[0, 1, 2].map((i) => (
                    <li key={i} className={p.top5[i] ? "" : "empty"}><span>{i + 3}</span>{p.top5[i] || "Choose below"}</li>
                  ))}
                </ol>
              </div>
              <div className="prof-b">
                <div className="prof-k">DRiT · {p.drit.length} chosen</div>
                <div className="chips">
                  {p.drit.length
                    ? p.drit.map((d) => <span key={d.text} className="chip" title={d.own ? "Written by the client" : undefined}>{d.text}{d.own && " ✎"}</span>)
                    : <span className="muted sm">Not started</span>}
                </div>
              </div>
              <div className="prof-b">
                <div className="prof-k">Natural Gifts</div>
                <div className="chips">
                  {p.gifts.length ? p.gifts.map((g) => <span key={g} className="chip chip-o">{g}</span>) : <span className="muted sm">Not started</span>}
                </div>
              </div>
              <div className="prof-b">
                <div className="prof-k">Time Frame</div>
                {p.timeframe.some(Boolean) && timeframe?.kind === "timeframe" ? (
                  <div className="tfgrid">
                    {timeframe.items.map((t, i) => <div key={t}><span>{t}</span><b>{p.timeframe[i] || "–"}</b></div>)}
                  </div>
                ) : <span className="muted sm">Not started</span>}
              </div>
            </div>
          </section>
        </div>

        <div className="col">
          <section className="card card-feat">
            <Eyebrow orange>Current lesson</Eyebrow>
            <div className="up-n">Lesson {pad(p.lesson)}</div>
            <h2 className="h-m">{l.title}</h2>
            <p className="sub-m">{l.subtitle}</p>
            <Link href={`/method/curriculum/${p.lesson}`} className="btn btn-k"><Icon name="play" size={14} /> Open lesson plan</Link>
          </section>
          {side}
          <section className="card">
            <div className="card-h"><h2 className="h-s">Worksheets</h2></div>
            <div className="wl">
              {TOOLS.map((t) => {
                const st = p.tools[t.id] ?? "todo";
                return (
                  <Link key={t.id} href={toolHref(t.id)} className="wl-r">
                    <span className={`dot dot-${st}`}>{st === "done" && <Icon name="check" size={12} />}</span>
                    <span className="wl-n">{t.name}</span>
                    <span className="wl-s">{STATUS_LABEL[st]}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
