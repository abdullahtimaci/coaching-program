"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Section = "portal" | "couples" | "auth";
type Props = { section: Section; className?: string; children: React.ReactNode };

const inSection = (section: Section, path: string) => {
  const couples = path === "/couples" || path.startsWith("/couples/");
  const auth = path.startsWith("/sign-in") || path.startsWith("/sign-up");
  if (section === "couples") return couples;
  if (section === "auth") return auth;
  return !couples && !auth;
};

function ActiveMain({ section, className, children }: Props) {
  const active = inSection(section, usePathname());
  return active
    ? <main id="main" className={className}>{children}</main>
    : <div className={className} data-inactive-section={section}>{children}</div>;
}

/**
 * The page's one <main> landmark. Next.js keeps the previous section's layout mounted but
 * hidden after navigation, so each section renders <main> only while it is the one showing
 * (a plain <div> otherwise). That keeps exactly one <main> in the document.
 * The Suspense fallback (used while prerendering routes whose path isn't known yet) is the
 * same content in a <main>.
 */
export function SectionMain(props: Props) {
  return (
    <Suspense fallback={<main id="main" className={props.className}>{props.children}</main>}>
      <ActiveMain {...props} />
    </Suspense>
  );
}
