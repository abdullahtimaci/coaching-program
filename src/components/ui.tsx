import Link from "next/link";
import { Icon } from "./Icon";

export function Eyebrow({ children, orange }: { children: React.ReactNode; orange?: boolean }) {
  return <div className={"eb" + (orange ? " eb-o" : "")}>{children}</div>;
}

export type PillTone = "o" | "m" | "v" | "plum";
/** Client stage -> pill tone */
export const STAGE_TONE: Record<string, PillTone> = { Single: "o", Dating: "m", Couple: "v" };
export function Pill({ children, tone = "plum" }: { children: React.ReactNode; tone?: PillTone }) {
  return <span className={"pill pill-" + tone}>{children}</span>;
}

/** Signature motif rule: LOVE, STRUCTURED. flanked by orange and violet lines. */
export function Motif() {
  return <div className="motif"><span>LOVE, STRUCTURED.</span></div>;
}

export type Crumb = { label: string; href?: string };

export function TopBar({ crumbs, right }: { crumbs: Crumb[]; right?: React.ReactNode }) {
  return (
    <header className="tb">
      <nav className="tb-crumbs" aria-label="Breadcrumb">
        {crumbs.map((c, i) =>
          c.href && i < crumbs.length - 1 ? (
            <Link key={i} href={c.href}>{c.label}</Link>
          ) : (
            <span key={i} className={i === crumbs.length - 1 ? "cur" : ""}>{c.label}</span>
          ),
        )}
      </nav>
      <div className="tb-r">
        {/* Search is visual only until there is a search backend. */}
        <div className="tb-search" aria-hidden="true">
          <Icon name="search" size={16} />
          <span>Search lessons, clients, tools</span>
          <kbd>⌘K</kbd>
        </div>
        {right}
      </div>
    </header>
  );
}

/** Draft-content note for Grow Your Practice: shown once for the section, on Growth Home (/grow). */
export function DraftNote() {
  return (
    <div className="note">
      <b>Draft content.</b> Grow Your Practice lessons and scripts are placeholders until Timaci supplies the final teachings.
    </div>
  );
}

/** Placeholder for screens scheduled in a later phase. */
export function ComingSoon({ crumbs, eyebrow, title, draft, children }: { crumbs: Crumb[]; eyebrow: string; title: string; draft?: boolean; children?: React.ReactNode }) {
  return (
    <>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        {draft && <DraftNote />}
        <section className="soon">
          <Eyebrow orange>{eyebrow}</Eyebrow>
          <h1 className="h-m">{title}</h1>
          <p>{children ?? "This screen is designed and scheduled for a later build phase."}</p>
        </section>
      </div>
    </>
  );
}
