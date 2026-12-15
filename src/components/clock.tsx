"use client";

// Date and greeting are read on the client so the prerendered shell
// never shows a stale build-time date.
import { useSyncExternalStore } from "react";

const noop = () => () => {};

export function TodayDate() {
  const s = useSyncExternalStore(
    noop,
    () => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
    () => "Today",
  );
  return <>{s}</>;
}

export function Greeting() {
  const s = useSyncExternalStore(
    noop,
    () => {
      const h = new Date().getHours();
      return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    },
    () => "Hello",
  );
  return <>{s}</>;
}
