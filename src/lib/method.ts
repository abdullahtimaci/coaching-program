// The Timaci Method: lessons, phases, worksheets.
// Lesson text comes from src/data/lessons.json (real content; do not edit it).
import lessonsJson from "@/data/lessons.json";
import { CLIENT_SECTIONS as CLIENT_SECTION_KEYS } from "./handout-rules.mjs";

export type SectionKey =
  | "objective"
  | "teaching"
  | "steps"
  | "exercise"
  | "rules"
  | "realization"
  | "application"
  | "commitment"
  | "fixes";

export type Lesson = {
  n: number;
  title: string;
  subtitle: string;
  sections: Partial<Record<SectionKey, string[]>>;
  /** [from, to] pairs */
  transform: [string, string][];
  principle: string;
};

export type Phase = {
  id: "I" | "II" | "III" | "IV";
  name: string;
  sub: string;
  lessons: number[];
};

export const LESSONS = lessonsJson as unknown as Lesson[];

export const PHASES: Phase[] = [
  { id: "I", name: "Foundation", sub: "The 8 Timaci Steps", lessons: [1, 2, 3, 4, 5, 6, 7, 8] },
  { id: "II", name: "Launch", sub: "Profile, apps & first dates", lessons: [9, 10, 11, 12] },
  { id: "III", name: "Decide & Commit", sub: "From dating to exclusivity", lessons: [13, 14, 15] },
  { id: "IV", name: "Build & Sustain", sub: "Grow, repair, maintain", lessons: [16, 17, 18, 19, 20] },
];

/** The nine-part coach format, in order. */
export const SECTION_META: [SectionKey, string][] = [
  ["objective", "Objective"],
  ["teaching", "Key Teaching"],
  ["steps", "Coach Instruction"],
  ["exercise", "Client Exercise"],
  ["rules", "Coach Rules"],
  ["realization", "Client Realization"],
  ["application", "Real-Life Application"],
  ["commitment", "Client Commitment"],
  ["fixes", "What This Lesson Fixes"],
];

/** Sections shown in the Client handout. */
export const CLIENT_SECTIONS = CLIENT_SECTION_KEYS as SectionKey[];

export const BONUS_LESSONS = [9];

export { TOOLS, toolForLesson as toolFor, type Tool } from "./tools";

export const lessonByN = (n: number) => LESSONS.find((l) => l.n === n);
export const phaseOf = (n: number) => PHASES.find((p) => p.lessons.includes(n));
export const pad = (n: number) => String(n).padStart(2, "0");
