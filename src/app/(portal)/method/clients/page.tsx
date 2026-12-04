import Link from "next/link";
import { RoleGate } from "@/components/role";
import { StageFilter } from "@/components/StageFilter";
import { Eyebrow, Pill, STAGE_TONE, TopBar } from "@/components/ui";
import { LESSONS, lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS } from "@/lib/sample";

const crumbs = [{ label: "Clients" }];

export default function ClientsPage() {
  const rows = SAMPLE_CLIENTS.map((c) => ({
    id: c.id,
    stage: c.stage,
    node: (
      <Link href={`/method/clients/${c.id}`} className="tbl-r">
        <span className="tbl-c"><span className="av">{c.initials}</span><b>{c.name}</b></span>
        <span><Pill tone={STAGE_TONE[c.stage]}>{c.stage}</Pill></span>
        <span><span className="mono">{pad(c.lesson)}</span> {lessonByN(c.lesson)?.title}</span>
        <span className="tbl-p">
          <span className="bar"><i style={{ width: `${(c.lesson / LESSONS.length) * 100}%` }} /></span>
          <span className="mono">{c.lesson}/{LESSONS.length}</span>
        </span>
        <span className={`id-${c.status.toLowerCase()}`}>Timaci {c.status}</span>
        <span className="mono">{c.next}</span>
      </Link>
    ),
  }));

  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <div className="pg-in">
        <div className="note"><b>Sample data.</b> The roster connects to real client accounts once coaches can invite clients.</div>
        <StageFilter
          title={<div><Eyebrow orange>Roster</Eyebrow><h1 className="h-l">Clients</h1></div>}
          header={
            <div className="tbl-h">
              <span>Client</span><span>Stage</span><span>Current lesson</span><span>Method progress</span><span>Identity</span><span>Next session</span>
            </div>
          }
          rows={rows}
        />
      </div>
    </RoleGate>
  );
}
