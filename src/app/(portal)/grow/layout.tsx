import { Suspense } from "react";
import { PlaybookProvider } from "@/components/grow/Playbook";
import { GrowthProfileProvider } from "@/components/grow/ProfileBuilder";
import { getDb } from "@/db";
import { getGrowth } from "@/lib/growth-repo";
import { getViewer, isLive } from "@/lib/live";

/** Grow Your Practice: coach's own Playbook progress and profile (live) or this browser (demo). */
export default function GrowLayout({ children }: { children: React.ReactNode }) {
  if (!isLive()) return <PlaybookProvider mode="demo">{children}</PlaybookProvider>;
  return (
    <Suspense fallback={null}>
      <LiveGrow>{children}</LiveGrow>
    </Suspense>
  );
}

async function LiveGrow({ children }: { children: React.ReactNode }) {
  const v = await getViewer();
  const growth = v && (v.role === "coach" || v.role === "admin") ? await getGrowth(getDb(), v) : null;
  return (
    <PlaybookProvider mode="live" initial={growth?.playbookDone ?? []}>
      <GrowthProfileProvider mode="live" initial={growth}>{children}</GrowthProfileProvider>
    </PlaybookProvider>
  );
}
