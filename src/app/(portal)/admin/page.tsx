import Link from "next/link";
import { Suspense } from "react";
import { RoleGate } from "@/components/role";
import { Eyebrow, Pill, STAGE_TONE, TopBar } from "@/components/ui";
import { getDb } from "@/db";
import { adminOverview, buildOverview, type AdminOverview, type OverviewClient } from "@/lib/admin-repo";
import { STAGES, listReassignments, type ReassignmentEntry } from "@/lib/clients-repo";
import { getViewer, isLive } from "@/lib/live";
import { lessonByN, pad } from "@/lib/method";
import { SAMPLE_CLIENTS } from "@/lib/sample";

const crumbs = [{ label: "Admin" }];

export default function AdminPage() {
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      {isLive() ? (
        <Suspense fallback={<div className="pg-in"><p className="muted">Loading overview…</p></div>}>
          <LiveAdmin />
        </Suspense>
      ) : (
        <Overview data={sampleOverview()} sample />
      )}
    </RoleGate>
  );
}

async function LiveAdmin() {
  const v = await getViewer();
  if (!v || v.role !== "admin") return null;
  const db = getDb();
  const [data, log] = await Promise.all([adminOverview(db, v), listReassignments(db, v, 20)]);
  return <Overview data={data} log={log} />;
}

/** Demo: the sample roster from the design prototype under one coach. */
function sampleOverview(): AdminOverview {
  return buildOverview(
    [{ userId: "sample-anna", name: "Anna Goodwin", email: "anna@example.com", role: "coach" }],
    SAMPLE_CLIENTS.map((c) => ({ id: c.id, name: c.name, email: "", stage: c.stage, lesson: c.lesson, joined: true, coachUserId: "sample-anna" })),
  );
}

function ClientLine({ c }: { c: OverviewClient }) {
  return (
    <Link href={`/method/clients/${c.id}`} className="ad-c">
      <span className="ad-c-n">{c.name}</span>
      <Pill tone={STAGE_TONE[c.stage]}>{c.stage}</Pill>
      <span className="mono ad-c-l" title={lessonByN(c.lesson)?.title}>L{pad(c.lesson)}</span>
      <span className={c.joined ? "acct-on" : "acct-wait"}>{c.joined ? "Active" : "Invited"}</span>
    </Link>
  );
}

function ReassignmentLog({ log }: { log: ReassignmentEntry[] }) {
  return (
    <section className="card" aria-labelledby="ad-log">
      <div className="card-h"><h2 className="h-s" id="ad-log">Recent reassignments</h2><span className="muted sm">Logged</span></div>
      {log.length === 0 ? (
        <p className="muted">No reassignments yet.</p>
      ) : (
        <div className="re-log">
          {log.map((e) => (
            <div key={e.id} className="re-log-r">
              <time dateTime={e.at}>{new Date(e.at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC</time>
              <Link href={`/method/clients/${e.clientId}`} className="lnk">{e.clientName}</Link>: {e.fromCoach} → {e.toCoach} <span className="muted">by {e.admin}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Overview({ data, sample, log = [] }: { data: AdminOverview; sample?: boolean; log?: ReassignmentEntry[] }) {
  const { totals } = data;
  return (
    <div className="pg-in">
      {sample && <div className="note"><b>Sample data.</b> With sign-in and the database set up, this shows every coach&apos;s real roster.</div>}
      <section className="hero">
        <div>
          <Eyebrow orange>Admin · Read-only</Eyebrow>
          <h1 className="h-xl">Admin overview</h1>
          <p className="lede">Every coach&apos;s roster at a glance. Open a client to see their profile; reassign from there.</p>
        </div>
        <div className="hero-stats">
          <div className="st"><div className="st-v">{totals.coaches}</div><div className="st-k">Coaches</div></div>
          <div className="st"><div className="st-v">{totals.clients}</div><div className="st-k">Clients</div></div>
          <div className="st"><div className="st-v">{totals.active}<small>/{totals.clients}</small></div><div className="st-k">Active ({totals.invited} invited)</div></div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card" aria-labelledby="ad-coaches">
          <div className="card-h"><h2 className="h-s" id="ad-coaches">Coaches and their rosters</h2><span className="muted sm">{data.coaches.length} listed</span></div>
          {data.coaches.length === 0 && <p className="muted">No coaches yet.</p>}
          <div className="ad-coaches">
            {data.coaches.map((co) => (
              <div key={co.userId} className="ad-coach">
                <div className="ad-coach-h">
                  <div>
                    <b>{co.name}</b>{co.role === "admin" && <span className="pill pill-o" style={{ marginLeft: 8 }}>Admin</span>}
                    {co.email && <span className="tbl-sub">{co.email}</span>}
                  </div>
                  <span className="ad-count" aria-label={`${co.clients.length} clients`}>{co.clients.length}</span>
                </div>
                <div className="ad-stage-counts mono">
                  {STAGES.map((s) => `${s} ${co.clients.filter((c) => c.stage === s).length}`).join(" · ")} · Invited {co.clients.filter((c) => !c.joined).length}
                </div>
                {co.clients.length ? (
                  <div className="ad-list">{co.clients.map((c) => <ClientLine key={c.id} c={c} />)}</div>
                ) : (
                  <p className="muted sm">No clients yet.</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="col">
          <section className="card" aria-labelledby="ad-unassigned">
            <div className="card-h"><h2 className="h-s" id="ad-unassigned">Unassigned clients</h2><span className="ad-count">{data.unassigned.length}</span></div>
            {data.unassigned.length ? (
              <>
                <p className="muted sm" style={{ marginBottom: 10 }}>Their coach is no longer a coach or admin. Open a client to reassign them.</p>
                <div className="ad-list">{data.unassigned.map((c) => <ClientLine key={c.id} c={c} />)}</div>
              </>
            ) : (
              <p className="muted">None. Every client has a coach.</p>
            )}
          </section>
          <ReassignmentLog log={log} />
          <section className="card" aria-labelledby="ad-stages">
            <div className="card-h"><h2 className="h-s" id="ad-stages">Clients by stage</h2></div>
            {STAGES.map((s) => (
              <div key={s} className="ad-stage">
                <div className="ad-stage-h"><Pill tone={STAGE_TONE[s]}>{s}</Pill><span className="ad-count">{data.byStage[s].length}</span></div>
                {data.byStage[s].length ? (
                  <div className="ad-list">{data.byStage[s].map((c) => <ClientLine key={c.id} c={c} />)}</div>
                ) : (
                  <p className="muted sm">None.</p>
                )}
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
