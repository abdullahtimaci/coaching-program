import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CouplesLesson } from "@/components/couples/CouplesLesson";
import { getDb } from "@/db";
import { CP_LESSONS, cpLesson } from "@/lib/couples-data";
import { couplesViewer } from "@/lib/couples-live";
import { getOwnReflection, partnerHasReflected } from "@/lib/couples-repo";
import { isLive } from "@/lib/live";

type Props = { params: Promise<{ n: string }> };

export function generateStaticParams() {
  return CP_LESSONS.map((l) => ({ n: String(l.n) }));
}

const parse = (raw: string) => {
  const n = Number(raw);
  return Number.isInteger(n) && cpLesson(n) ? n : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = parse((await params).n);
  return { title: n ? `${cpLesson(n)!.title} · Couples Program` : "Lesson not found" };
}

export default async function CouplesLessonPage({ params }: Props) {
  const n = parse((await params).n);
  if (!n) notFound();
  if (!isLive()) return <CouplesLesson n={n} />;
  return (
    <Suspense fallback={<CouplesLesson n={n} />}>
      <LiveLesson n={n} />
    </Suspense>
  );
}

/** The partner's OWN reflection text, and only a yes/no for the other partner's. */
async function LiveLesson({ n }: { n: number }) {
  const who = await couplesViewer();
  if (who.kind !== "partner") return <CouplesLesson n={n} />;
  const db = getDb();
  const [own, partnerWrote] = await Promise.all([getOwnReflection(db, who.ctx, n), partnerHasReflected(db, who.ctx, n)]);
  return <CouplesLesson n={n} ownInitial={own} partnerWrote={partnerWrote} />;
}
