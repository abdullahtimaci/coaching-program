import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PhaseFilter } from "@/components/PhaseFilter";
import { RoleGate } from "@/components/role";
import { Eyebrow, Pill, TopBar } from "@/components/ui";
import { BONUS_LESSONS, PHASES, lessonByN, pad } from "@/lib/method";

export default function CurriculumPage() {
  const sections = PHASES.map((p) => ({
    id: p.id,
    label: `${p.id} · ${p.name}`,
    node: (
      <section className="phase" aria-labelledby={`phase-${p.id}`}>
        <div className="phase-h">
          <div className="phase-id">{p.id}</div>
          <div>
            <h2 className="h-m" id={`phase-${p.id}`}>{p.name}</h2>
            <div className="muted">{p.sub} · {p.lessons.length} lessons</div>
          </div>
        </div>
        <div className="lgrid">
          {p.lessons.map((n) => {
            const l = lessonByN(n)!;
            const tf = l.transform[0];
            return (
              <Link key={n} href={`/method/curriculum/${n}`} className="lcard">
                <div className="lcard-top">
                  <span className="lcard-n">{pad(n)}</span>
                  {BONUS_LESSONS.includes(n) && <Pill tone="o">Bonus</Pill>}
                </div>
                <div className="lcard-t">{l.title}</div>
                <div className="lcard-s">{l.subtitle}</div>
                {tf && (
                  <div className="lcard-ft">
                    <span>{tf[0]}</span>
                    <Icon name="arrow" size={14} />
                    <b>{tf[1]}</b>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>
    ),
  }));

  const crumbs = [{ label: "Curriculum" }];
  // Coach/admin only (also enforced by the proxy when sign-in is on).
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <section className="cur-hero">
          <div>
            <Eyebrow orange>The Timaci Method · Coach Curriculum</Eyebrow>
            <h1 className="h-xl">Twenty lessons.<br />One structure.</h1>
          </div>
          <p className="lede">
            Every lesson follows the same nine-part coach format, from Objective to Timaci Principle, so any licensed coach
            delivers the Method the same way.
          </p>
        </section>
        <PhaseFilter sections={sections} />
      </div>
    </RoleGate>
  );
}
