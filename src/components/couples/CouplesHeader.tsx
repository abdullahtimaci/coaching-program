"use client";

import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCouples } from "./CouplesProvider";

const TABS = [
  { href: "/couples", label: "Program", match: (p: string) => p === "/couples" || p.startsWith("/couples/lesson") },
  { href: "/couples/agreement", label: "Our Agreement", match: (p: string) => p.startsWith("/couples/agreement") },
  { href: "/couples/checkin", label: "Monthly Check-In", match: (p: string) => p.startsWith("/couples/checkin") },
];

export function CouplesHeader() {
  const { mode, names, me, setMe } = useCouples();
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  // Publish the sticky header's height so lesson actions can stick just below it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--cp-hd-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <header className="cp-hd" ref={ref}>
        <Link href="/couples" className="cp-brand">
          <Image src="/brand/mark-white.png" alt="" width={34} height={29} priority />
          <div><b>timaci</b><span>Couples Program</span></div>
        </Link>
        <nav className="cp-tabs" aria-label="Couples Program">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={t.match(pathname) ? "on" : ""} aria-current={t.match(pathname) ? "page" : undefined}>{t.label}</Link>
          ))}
        </nav>
        <div className="cp-pair">
          <div className="av av-o" aria-hidden="true">{names.a[0]}</div>
          <div className="av" aria-hidden="true">{names.b[0]}</div>
          <span className="cp-pair-n">{names.a} & {names.b}</span>
          {mode === "live" && <UserButton />}
        </div>
      </header>
      <div className="cp-gl" />
      {mode === "demo" && setMe && (
        <div className="cp-bar" role="region" aria-label="Demo">
          <b>Demo.</b> Viewing as
          <div className="seg seg-sm" role="radiogroup" aria-label="Viewing as">
            {(["a", "b"] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={me === s} className={me === s ? "on" : ""} onClick={() => setMe(s)}>{names[s]}</button>
            ))}
          </div>
          Each partner sees only their own reflections. Saved in this browser only.
        </div>
      )}
      {mode === "preview" && (
        <div className="cp-bar" role="region" aria-label="Coach preview">
          <b>Coach preview.</b> A sample couple, read-only. Partners&apos; private reflections are never shown here. <Link href="/method/today">Back to the portal</Link>
        </div>
      )}
    </>
  );
}
