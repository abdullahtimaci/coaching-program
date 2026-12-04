import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { ProgressRing } from "@/components/ProgressRing";
import { RoleGate } from "@/components/role";
import { Eyebrow, TopBar } from "@/components/ui";
import { LESSONS, TOOLS, lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS, SAMPLE_PROFILES } from "@/lib/sample";
import { TOP5_FIXED, toolById } from "@/lib/tools";
import { STATUS_LABEL } from "@/lib/worksheet";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return SAMPLE_CLIENTS.map((c) => ({ id: c.id }));
}

export default async function ClientPage({ params }: Props) {
  const { id } = await params;
  const c = SAMPLE_CLIENTS.find((x) => x.id === id);
  const p = SAMPLE_PROFILES[id];
  if (!c || !p) notFound();
  const l = lessonByN(c.lesson)!;
  const timeframe = toolById("timeframe");
  const crumbs = [{ label: "Clients", href: "/method/clients" }, { label: c.name }];

  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <div className="note"><b>Sample data.</b> Profiles fill from the client&apos;s own worksheets once client accounts are linked to coaches.</div>
        <section className="cl-hero">
          <div className="av av-xl">{c.initials}</div>
          <div className="cl-hero-m">
            <Eyebrow orange>{c.stage} · Timaci {c.status}</Eyebrow>
            <h1 className="h-l">{c.name}</h1>
            <p className="muted">{c.note}</p>
          </div>
          <div className="cl-ring">
            <ProgressRing value={c.lesson / LESSONS.length} size={96} stroke={7} />
            <div className="cl-ring-v"><b>{c.lesson}</b><span>of {LESSONS.length}</span></div>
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
                      <li key={i} className={p.top5[i] ? "" : "empty"}><span>{i + 3}</span>{p.top5[i] ?? "Choose below"}</li>
                    ))}
                  </ol>
                </div>
                <div className="prof-b">
                  <div className="prof-k">DRiT · {p.drit.length} chosen</div>
                  <div className="chips">
                    {p.drit.length ? p.drit.map((d) => <span key={d} className="chip">{d}</span>) : <span className="muted sm">Not started</span>}
                  </div>
                </div>
                <div className="prof-b">
                  <div className="prof-k">Natural Gifts</div>
                  <div className="chips">
                    {p.gifts.length ? p.gifts.map((g) => <span key={g} className="chip chip-o">{g}</span>) : <span className="muted sm">Not started</span>}
                  </div>
                </div>
                {p.timeframe.length > 0 && timeframe?.kind === "timeframe" && (
                  <div className="prof-b">
                    <div className="prof-k">Time Frame</div>
                    <div className="tfgrid">
                      {timeframe.items.map((t, i) => <div key={t}><span>{t}</span><b>{p.timeframe[i] ?? "–"}</b></div>)}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="col">
            <section className="card card-feat">
              <Eyebrow orange>Current lesson</Eyebrow>
              <div className="up-n">Lesson {pad(c.lesson)}</div>
              <h2 className="h-m">{l.title}</h2>
              <p className="sub-m">{l.subtitle}</p>
              <Link href={`/method/curriculum/${c.lesson}`} className="btn btn-k"><Icon name="play" size={14} /> Open lesson plan</Link>
            </section>
            <section className="card">
              <div className="card-h"><h2 className="h-s">Worksheets</h2></div>
              <div className="wl">
                {TOOLS.map((t) => {
                  const st = p.tools[t.id] ?? "todo";
                  return (
                    <Link key={t.id} href={`/method/toolkit/${t.id}`} className="wl-r">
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
    </RoleGate>
  );
}
