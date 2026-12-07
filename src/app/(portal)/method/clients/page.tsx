import Link from "next/link";
import { Suspense } from "react";
import { RoleGate } from "@/components/role";
import { CancelInvite, InviteForm } from "@/components/RosterForms";
import { StageFilter } from "@/components/StageFilter";
import { Eyebrow, Pill, STAGE_TONE, TopBar } from "@/components/ui";
import { getDb } from "@/db";
import { listClients } from "@/lib/clients-repo";
import { ensureViewerUser, getViewer, isLive } from "@/lib/live";
import { LESSONS, lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS, nextShort } from "@/lib/sample";

const crumbs = [{ label: "Clients" }];
const title = <div><Eyebrow orange>Roster</Eyebrow><h1 className="h-l">Clients</h1></div>;

function Progress({ lesson }: { lesson: number }) {
  return (
    <span className="tbl-p">
      <span className="bar"><i style={{ width: `${(lesson / LESSONS.length) * 100}%` }} /></span>
      <span className="mono">{lesson}/{LESSONS.length}</span>
    </span>
  );
}

export default function ClientsPage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      {isLive() ? (
        <Suspense fallback={<div className="pg-in"><p className="muted">Loading clients…</p></div>}>
          <LiveClients />
        </Suspense>
      ) : (
        <SampleClients />
      )}
    </RoleGate>
  );
}

/** Live: coaches see their own clients; admins see everyone's, with the coach. */
async function LiveClients() {
  const v = await getViewer();
  if (!v || v.role === "client") return null;
  await ensureViewerUser();
  const list = await listClients(getDb(), v);
  const rows = list.map((c) => ({
    id: c.id,
    stage: c.stage,
    node: (
      <div className="tbl-r">
        <span className="tbl-c">
          <span className="av">{c.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}</span>
          <Link href={`/method/clients/${c.id}`}>
            <b>{c.name}</b>
            <span className="tbl-sub" title={v.role === "admin" ? undefined : c.email}>{v.role === "admin" ? `Coach: ${c.coachName ?? "unknown"}` : c.email}</span>
          </Link>
        </span>
        <span><Pill tone={STAGE_TONE[c.stage]}>{c.stage}</Pill></span>
        <span><span className="mono">{pad(c.currentLesson)}</span> {lessonByN(c.currentLesson)?.title}</span>
        <Progress lesson={c.currentLesson} />
        <span className={`id-${c.identity.toLowerCase()}`}>Timaci {c.identity}</span>
        <span>
          {c.clientUserId ? <span className="acct-on">Active</span> : <><span className="acct-wait">Invite sent</span><CancelInvite id={c.id} /></>}
        </span>
      </div>
    ),
  }));
  return (
    <div className="pg-in">
      <InviteForm />
      <StageFilter
        title={title}
        header={<div className="tbl-h"><span>Client</span><span>Stage</span><span>Current lesson</span><span>Method progress</span><span>Identity</span><span>Account</span></div>}
        rows={rows}
        empty={v.role === "admin" ? "No clients yet." : "No clients yet. Invite your first client above."}
      />
    </div>
  );
}

/** Demo: sample roster from the design prototype. */
function SampleClients() {
  const rows = SAMPLE_CLIENTS.map((c) => ({
    id: c.id,
    stage: c.stage,
    node: (
      <Link href={`/method/clients/${c.id}`} className="tbl-r">
        <span className="tbl-c"><span className="av">{c.initials}</span><b>{c.name}</b></span>
        <span><Pill tone={STAGE_TONE[c.stage]}>{c.stage}</Pill></span>
        <span><span className="mono">{pad(c.lesson)}</span> {lessonByN(c.lesson)?.title}</span>
        <Progress lesson={c.lesson} />
        <span className={`id-${c.status.toLowerCase()}`}>Timaci {c.status}</span>
        <span className="mono">{nextShort(c.next)}</span>
      </Link>
    ),
  }));
  return (
    <div className="pg-in">
      <div className="note"><b>Sample data.</b> With sign-in and the database set up, coaches invite their own clients here.</div>
      <StageFilter
        title={title}
        header={<div className="tbl-h"><span>Client</span><span>Stage</span><span>Current lesson</span><span>Method progress</span><span>Identity</span><span>Next session</span></div>}
        rows={rows}
      />
    </div>
  );
}
