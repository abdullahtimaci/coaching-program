"use client";

import { useSyncExternalStore } from "react";

export type UpNextCandidate = { key: string; day: number; minutes: number; node: React.ReactNode };

const noop = () => () => {};
const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

/**
 * Shows the first session that hasn't started yet, by the viewer's clock: later today,
 * else the next day's first. Candidates are pre-rendered on the server and ordered by
 * day, then time. The server render (no clock) shows the first candidate.
 */
export function UpNext({ candidates, empty }: { candidates: UpNextCandidate[]; empty: React.ReactNode }) {
  const now = useSyncExternalStore(noop, nowMinutes, () => -1);
  const pick = candidates.find((c) => c.day > 0 || c.minutes > now);
  return <>{pick ? pick.node : empty}</>;
}
