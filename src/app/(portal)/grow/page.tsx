import Link from "next/link";
import { ContinuePlaybook, EnrollmentPath, GrowStats, GrowthActions } from "@/components/grow/GrowHome";
import { Icon } from "@/components/Icon";
import { RoleGate } from "@/components/role";
import { SampleLabel } from "@/components/SampleLabel";
import { DraftNote, Eyebrow, TopBar } from "@/components/ui";

const crumbs = [{ label: "Grow Your Practice" }];

/** Sample "where clients come from" split (design prototype). */
const SOURCES: [string, number][] = [["Timaci Directory", 44], ["Referral partners", 22], ["Instagram", 22], ["Workshops", 12]];

export default function GrowthHomePage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} right={<Link href="/grow/leads" className="btn btn-p"><Icon name="funnel" size={16} /> Open Leads</Link>} />
      <div className="pg-in">
        <DraftNote />
        <section className="hero">
          <div>
            <Eyebrow orange>Grow Your Practice · Business track</Eyebrow>
            <h1 className="h-xl">Fill your practice<br /><span className="grad-t">with structure.</span></h1>
            <p className="lede">Use the same clarity you teach clients to grow your business: a clear niche, a clear offer and a clear next step for every lead.</p>
          </div>
          <div className="g-stats">
            <SampleLabel text="Sample numbers" title="Sample leads and amounts, not your real pipeline" />
            <GrowStats />
          </div>
        </section>

        <div className="grid-2">
          <GrowthActions />
          <ContinuePlaybook />
        </div>

        <section className="card">
          <div className="card-h">
            <h2 className="h-s">Your enrollment path <SampleLabel text="Sample pipeline" /></h2>
            <Link href="/grow/leads" className="lnk">Open Leads <Icon name="arrow" size={14} /></Link>
          </div>
          <EnrollmentPath />
          <div className="g-src">
            <span className="muted sm">Where clients come from <SampleLabel /></span>
            {SOURCES.map(([k, v]) => (
              <div key={k} className="g-src-r"><span>{k}</span><div className="bar"><i style={{ width: `${v}%` }} /></div><b className="mono">{v}%</b></div>
            ))}
          </div>
        </section>
      </div>
    </RoleGate>
  );
}
