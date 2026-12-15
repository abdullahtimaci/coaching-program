"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "./Icon";
import { UserButton } from "@clerk/nextjs";
import { ROLES, useRole, type Role } from "./role";
import { SampleLabel } from "./SampleLabel";
import { SAMPLE_ADMIN, SAMPLE_CLIENT_USER, SAMPLE_COACH } from "@/lib/sample";

type Item = { href: string; label: string; icon: IconName; exact?: boolean };
type Group = { label: string; items: Item[] };

const METHOD: Item[] = [
  { href: "/method/today", label: "Today", icon: "home" },
  { href: "/method/curriculum", label: "Curriculum", icon: "book" },
  { href: "/method/clients", label: "Clients", icon: "users" },
  { href: "/method/toolkit", label: "Client Toolkit", icon: "tool" },
];
const GROW: Item[] = [
  { href: "/grow", label: "Growth Home", icon: "trend", exact: true },
  { href: "/grow/playbook", label: "Playbook", icon: "book" },
  { href: "/grow/leads", label: "Leads", icon: "funnel" },
  { href: "/grow/scripts", label: "Script Library", icon: "chat" },
  { href: "/grow/profile", label: "Profile & Packages", icon: "id" },
];
const ACCOUNT: Item[] = [{ href: "/account/license", label: "License", icon: "award" }];
/** Coaches/admins open the Couples Program as a read-only preview. */
const METHOD_STAFF: Item[] = [...METHOD, { href: "/couples", label: "Couples Program", icon: "heart" }];

const NAV: Record<Role, Group[]> = {
  coach: [
    { label: "The Timaci Method", items: METHOD_STAFF },
    { label: "Grow Your Practice", items: GROW },
    { label: "Account", items: ACCOUNT },
  ],
  // Clients see their own program only (handout view of lessons).
  client: [
    { label: "My Program", items: [METHOD[0], { ...METHOD[3], label: "My Worksheets" }] },
  ],
  admin: [
    { label: "The Timaci Method", items: METHOD_STAFF },
    { label: "Grow Your Practice", items: GROW },
    { label: "Account", items: ACCOUNT },
    { label: "Admin", items: [{ href: "/admin", label: "Admin overview", icon: "shield" }] },
  ],
};

const ROLE_LABEL: Record<Role, string> = { coach: "Coach", client: "Client", admin: "Admin" };

export function Sidebar() {
  const pathname = usePathname();
  const { role, mode, setRole, me: clerkMe } = useRole();
  const isOn = (it: Item) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/"));

  const title = role === "client" ? "Client" : role === "admin" ? "Admin" : "Coach";
  const me =
    mode === "clerk"
      ? clerkMe && { ...clerkMe, title }
      : role === "client"
        ? { initials: SAMPLE_CLIENT_USER.initials, name: SAMPLE_CLIENT_USER.name, title: "Client" }
        : role === "admin"
          ? SAMPLE_ADMIN
          : SAMPLE_COACH;
  const lic = SAMPLE_COACH.license;

  // Phones and tablets (< 960px): the sidebar is a slide-in menu opened from the top bar.
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  // Following any link inside the menu closes it.
  const closeOnLink = (e: React.MouseEvent) => { if ((e.target as Element).closest("a")) setOpen(false); };

  return (
    <>
    <div className="sb-mbar">
      <button ref={menuBtn} type="button" className="sb-menu" aria-label="Open menu" aria-expanded={open} aria-controls="sb" onClick={() => setOpen(true)}>
        <Icon name="menu" size={22} />
      </button>
      <Link href="/method/today" className="sb-mbar-brand">
        <Image src="/brand/mark-white.png" alt="" width={30} height={26} />
        <span className="sb-word">timaci<span>.pro</span></span>
      </Link>
    </div>
    <div className={"sb-scrim" + (open ? " open" : "")} onClick={() => setOpen(false)} aria-hidden="true" />
    <aside id="sb" className={"sb" + (open ? " open" : "")} onClick={closeOnLink} aria-label="Menu">
      <button ref={closeBtn} type="button" className="sb-x" aria-label="Close menu" onClick={() => { setOpen(false); menuBtn.current?.focus(); }}>
        <Icon name="close" size={20} />
      </button>
      <Link href="/method/today" className="sb-brand">
        <Image src="/brand/mark-white.png" alt="" width={40} height={34} className="sb-mark" priority />
        <div>
          <div className="sb-word">timaci<span>.pro</span></div>
          <div className="sb-tag">LOVE, STRUCTURED.</div>
        </div>
      </Link>

      <nav className="sb-nav" aria-label="Main">
        {(role ? NAV[role] : []).map((g) => (
          <div key={g.label} style={{ display: "contents" }}>
            <div className="sb-grp">{g.label}</div>
            {g.items.map((it) => (
              <Link key={it.href} href={it.href} className={"sb-item" + (isOn(it) ? " on" : "")} aria-current={isOn(it) ? "page" : undefined}>
                <Icon name={it.icon} /> <span>{it.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="sb-foot">
        {(role === "coach" || role === "admin") && (
          <Link href="/account/license" className="sb-lic">
            <div className="sb-lic-k">Timaci Licensed Coach <SampleLabel tone="dark" title="Sample license details, not your real license" /></div>
            <div className="sb-lic-v">Level {lic.level}</div>
            <div className="sb-lic-bar"><i style={{ width: `${lic.progress * 100}%` }} /></div>
            <div className="sb-lic-s">Renewal in {lic.renewalDays} days</div>
          </Link>
        )}

        {mode === "demo" && setRole && (
        <div className="sb-role">
          <div className="sb-role-k">Demo role</div>
          <div className="sb-role-seg" role="radiogroup" aria-label="Demo role">
            {ROLES.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={role === r} className={role === r ? "on" : ""} onClick={() => setRole(r)}>
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
        )}

        {me && (
          <div className="sb-me">
            {mode === "clerk" ? <UserButton /> : <div className="av av-o">{me.initials}</div>}
            <div>
              <div className="sb-me-n">{me.name}</div>
              <div className="sb-me-r">{me.title}</div>
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
}
