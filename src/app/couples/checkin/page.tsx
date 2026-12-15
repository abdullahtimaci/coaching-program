import type { Metadata } from "next";
import { Suspense } from "react";
import { CouplesCheckin } from "@/components/couples/CouplesCheckin";
import { getDb } from "@/db";
import { couplesViewer, currentMonth } from "@/lib/couples-live";
import { completedCheckins, getCheckin } from "@/lib/couples-repo";
import { isLive } from "@/lib/live";

export const metadata: Metadata = { title: "Monthly Check-In · Couples Program" };

export default function CheckinPage() {
  // Demo: static page; the month comes from the viewer's clock.
  if (!isLive()) return <CouplesCheckin />;
  return (
    <Suspense fallback={null}>
      <LiveCheckin />
    </Suspense>
  );
}

async function LiveCheckin() {
  const who = await couplesViewer(); // reads the session first, so the clock below is request-time
  const month = currentMonth();
  if (who.kind !== "partner") return <CouplesCheckin month={month} />;
  const db = getDb();
  const [initial, completed] = await Promise.all([getCheckin(db, who.ctx, month), completedCheckins(db, who.ctx)]);
  return <CouplesCheckin month={month} initial={initial} completed={completed} />;
}
