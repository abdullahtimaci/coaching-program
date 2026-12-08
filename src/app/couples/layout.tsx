import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CouplesHeader } from "@/components/couples/CouplesHeader";
import { CouplesProvider } from "@/components/couples/CouplesProvider";
import { SectionMain } from "@/components/SectionMain";
import { Eyebrow } from "@/components/ui";
import { getDb } from "@/db";
import { couplesViewer } from "@/lib/couples-live";
import { getAgreement, listDone } from "@/lib/couples-repo";
import { isLive } from "@/lib/live";

export const metadata: Metadata = { title: "Couples Program · timaci" };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="cp">
      <CouplesHeader />
      <SectionMain section="couples">{children}</SectionMain>
    </div>
  );
}

/**
 * Couples Program (mobile-first, client-facing).
 * Demo: sample couple in this browser. Live: the two linked partners. Coaches/admins: read-only preview.
 */
export default function CouplesLayout({ children }: { children: React.ReactNode }) {
  if (!isLive()) {
    return <CouplesProvider mode="demo"><Shell>{children}</Shell></CouplesProvider>;
  }
  return (
    <Suspense fallback={null}>
      <LiveCouples>{children}</LiveCouples>
    </Suspense>
  );
}

async function LiveCouples({ children }: { children: React.ReactNode }) {
  const who = await couplesViewer();
  if (who.kind === "none") return <NotInCouple />;
  if (who.kind === "staff") return <CouplesProvider mode="preview"><Shell>{children}</Shell></CouplesProvider>;
  const { ctx } = who;
  const db = getDb();
  const [done, agreement] = await Promise.all([listDone(db, ctx), getAgreement(db, ctx)]);
  const names = ctx.slot === "a" ? { a: ctx.me.firstName, b: ctx.partner.firstName } : { a: ctx.partner.firstName, b: ctx.me.firstName };
  return (
    <CouplesProvider mode="live" me={ctx.slot} names={names} initialDone={done} initialAgreement={agreement}>
      <Shell>{children}</Shell>
    </CouplesProvider>
  );
}

function NotInCouple() {
  return (
    <div className="cp">
      <div className="cp-gl" />
      <SectionMain section="couples">
      <section className="cp-none soon">
        <Eyebrow orange>Couples Program</Eyebrow>
        <h1 className="h-m">This program is for couples.</h1>
        <p>Your coach adds you and your partner to the Couples Program. If you&apos;re expecting to join, ask your coach to send the couple invitation.</p>
        <p><Link href="/method/today" className="lnk">Go to your Today page</Link></p>
      </section>
      </SectionMain>
    </div>
  );
}
