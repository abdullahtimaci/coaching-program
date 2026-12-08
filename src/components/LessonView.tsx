"use client";

import { useState } from "react";
import { useRole } from "./role";
import { TopBar, type Crumb } from "./ui";

export type LessonSection = {
  key: string;
  label: string;
  /** Shown in the Client handout */
  client: boolean;
  body: React.ReactNode;
  /** Client-handout version (coach-facing lines hidden/flagged) */
  handoutBody?: React.ReactNode;
  /** Nothing left for clients once coach-facing lines are hidden (e.g. Objective) */
  clientEmpty?: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Coach view shows all nine sections plus Transformation.
 * Client handout shows Objective, Client Exercise, Client Realization, Client Commitment.
 * The client role always gets the handout (and so does anyone while the role is still loading).
 */
export function LessonView({
  crumbs,
  hero,
  sections,
  transformation,
  principle,
  tocExtras,
}: {
  crumbs: Crumb[];
  hero: React.ReactNode;
  sections: LessonSection[];
  transformation: React.ReactNode | null;
  principle: React.ReactNode;
  tocExtras: React.ReactNode;
}) {
  const { role } = useRole();
  const [picked, setPicked] = useState<"coach" | "client">("coach");
  const isStaff = role === "coach" || role === "admin";
  // Clients can't open the Curriculum overview, so their breadcrumb starts at Today.
  const shownCrumbs = isStaff ? crumbs : [{ label: "Today", href: "/method/today" }, ...crumbs.slice(1)];
  const mode = isStaff ? picked : "client";
  // Coaches previewing the handout still see empty sections (with flags); clients don't.
  const shown = mode === "coach" ? sections : sections.filter((s) => s.client && (isStaff || !s.clientEmpty));

  const toggle =
    !isStaff ? (
      <span className="pill pill-o">Client handout</span>
    ) : (
      <div className="seg seg-sm" role="tablist" aria-label="Lesson view">
        <button type="button" role="tab" aria-selected={mode === "coach"} className={mode === "coach" ? "on" : ""} onClick={() => setPicked("coach")}>
          Coach view
        </button>
        <button type="button" role="tab" aria-selected={mode === "client"} className={mode === "client" ? "on" : ""} onClick={() => setPicked("client")}>
          Client handout
        </button>
      </div>
    );

  return (
    <>
      <TopBar crumbs={shownCrumbs} right={toggle} />
      {hero}
      <div className="ls-body">
        <nav className="ls-toc" aria-label="In this lesson">
          <div className="ls-toc-k">In this lesson</div>
          {shown.map((s, i) => (
            <a key={s.key} href={`#s-${s.key}`}><span>{pad(i + 1)}</span>{s.label}</a>
          ))}
          <a href="#s-principle"><span>{pad(shown.length + 1)}</span>Timaci Principle</a>
          {tocExtras}
        </nav>
        <article className="ls-art">
          {shown.map((s, i) => (
            <section key={s.key} id={`s-${s.key}`} className={`ls-sec ls-${s.key}`}>
              <div className="ls-sec-h">
                <span className="ls-sec-n">{pad(i + 1)}</span>
                <h2 className="h-m">{s.label}</h2>
              </div>
              <div className="ls-sec-b">{mode === "client" && s.handoutBody ? s.handoutBody : s.body}</div>
            </section>
          ))}
          {mode === "coach" && transformation}
          {principle}
        </article>
      </div>
    </>
  );
}
