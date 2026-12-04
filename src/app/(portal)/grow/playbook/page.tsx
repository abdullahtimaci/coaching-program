import Link from "next/link";
import { PlaybookPill, PlaybookProgress } from "@/components/grow/Playbook";
import { RoleGate } from "@/components/role";
import { DraftNote, Eyebrow, TopBar } from "@/components/ui";
import { GROW_MODULES, growLesson } from "@/lib/grow-data";
import { pad } from "@/lib/method";

const crumbs = [{ label: "Grow Your Practice", href: "/grow" }, { label: "Playbook" }];

export default function PlaybookPage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <section className="cur-hero">
          <div>
            <Eyebrow orange>Grow Your Practice · Playbook</Eyebrow>
            <h1 className="h-xl">Twelve lessons.<br />One business system.</h1>
          </div>
          <div>
            <p className="lede">
              Kept separate from the Method on purpose. The Method is how you coach; this track is how you find and enroll
              clients. Included for Career Starters and Lead Professionals, and available as an add-on for everyone else.
            </p>
            <PlaybookProgress />
          </div>
        </section>
        <DraftNote />
        {GROW_MODULES.map((m) => (
          <section key={m.id} className="phase" aria-labelledby={`mod-${m.id}`}>
            <div className="phase-h">
              <div className="phase-id g-mid">{m.id}</div>
              <div><h2 className="h-m" id={`mod-${m.id}`}>{m.name}</h2><div className="muted">{m.sub} · {m.lessons.length} lessons</div></div>
            </div>
            <div className="lgrid">
              {m.lessons.map((n) => {
                const l = growLesson(n)!;
                return (
                  <Link key={n} href={`/grow/playbook/${n}`} className="lcard">
                    <div className="lcard-top"><span className="lcard-n">{pad(n)}</span><PlaybookPill n={n} /></div>
                    <div className="lcard-t">{l.title}</div>
                    <div className="lcard-s">{l.subtitle}</div>
                    <div className="g-metric"><span>Goal</span>{l.metric}</div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </RoleGate>
  );
}
