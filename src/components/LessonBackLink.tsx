"use client";

import Link from "next/link";
import { Icon } from "./Icon";
import { useRole } from "./role";

/** Coaches and admins go back to the Curriculum; clients (who can't open it) go back to Today. */
export function LessonBackLink() {
  const { role } = useRole();
  const staff = role === "coach" || role === "admin";
  return (
    <Link href={staff ? "/method/curriculum" : "/method/today"} className="ls-back">
      <Icon name="back" size={16} /> {staff ? "Curriculum" : "Today"}
    </Link>
  );
}
