import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProfileView, type ProfileData } from "@/components/ProfileView";
import { RoleGate } from "@/components/role";
import { ClientSettingsForm, ReassignForm } from "@/components/RosterForms";
import { TopBar } from "@/components/ui";
import { getDb } from "@/db";
import { clientAnswers, getClient, listCoaches } from "@/lib/clients-repo";
import { coupleOfClient } from "@/lib/couples-repo";
import { getViewer, isLive } from "@/lib/live";
import { LESSONS } from "@/lib/method";
import { profileFromAnswers } from "@/lib/profile";
import { SAMPLE_CLIENTS, SAMPLE_PROFILES } from "@/lib/sample";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return SAMPLE_CLIENTS.map((c) => ({ id: c.id }));
}

export default function ClientPage({ params }: Props) {
  if (!isLive()) return <SampleProfile params={params} />;
  return (
    <Suspense fallback={<TopBar crumbs={[{ label: "Clients", href: "/method/clients" }]} />}>
      <LiveProfile params={params} />
    </Suspense>
  );
}

/** Live: the coach's own client (or any client for admins), from the database. */
async function LiveProfile({ params }: Props) {
  const { id } = await params;
  const v = await getViewer();
  const db = getDb();
  const row = v && (await getClient(db, v, id));
  if (!v || !row) notFound();
  const [saved, coaches, couple] = await Promise.all([
    clientAnswers(db, v, id),
    v.role === "admin" ? listCoaches(db) : null,
    v.role === "admin" ? coupleOfClient(db, id) : null,
  ]);
  const partnerId = couple ? (couple.partnerAClientId === id ? couple.partnerBClientId : couple.partnerAClientId) : null;
  const partner = partnerId ? await getClient(db, v, partnerId) : null;
  const crumbs = [{ label: "Clients", href: "/method/clients" }, { label: row.name }];
  const joined = Boolean(row.clientUserId);
  return (
    <>
      <TopBar crumbs={crumbs} />
      <ProfileView
        p={profileFromAnswers(row, saved)}
        toolHref={(t) => `/method/clients/${row.id}/worksheet/${t}`}
        banner={!joined && (
          <div className="note"><b>Invitation sent.</b> {row.name} hasn&apos;t created their account yet. The profile fills in as they complete their worksheets.</div>
        )}
        side={
          <>
            <ClientSettingsForm id={row.id} stage={row.stage} currentLesson={row.currentLesson} identity={row.identity} note={row.note}
              lessons={LESSONS.map((l) => ({ n: l.n, title: l.title }))} />
            {coaches && <ReassignForm id={row.id} clientName={row.name} partnerName={partner?.name} coachUserId={row.coachUserId} coaches={coaches} />}
          </>
        }
      />
    </>
  );
}

/** Demo: sample profiles from the design prototype. */
async function SampleProfile({ params }: Props) {
  const { id } = await params;
  const c = SAMPLE_CLIENTS.find((x) => x.id === id);
  const s = SAMPLE_PROFILES[id];
  if (!c || !s) notFound();
  const p: ProfileData = {
    name: c.name, initials: c.initials, stage: c.stage, identity: c.status, note: c.note, lesson: c.lesson,
    top5: s.top5, drit: s.drit.map((text) => ({ text })), gifts: s.gifts, timeframe: s.timeframe, tools: s.tools,
  };
  const crumbs = [{ label: "Clients", href: "/method/clients" }, { label: c.name }];
  return (
    <RoleGate crumbs={crumbs}>
      <TopBar crumbs={crumbs} />
      <ProfileView
        p={p}
        toolHref={(t) => `/method/toolkit/${t}`}
        banner={<div className="note"><b>Sample data.</b> With sign-in and the database set up, profiles fill from each client&apos;s own worksheets.</div>}
      />
    </RoleGate>
  );
}
