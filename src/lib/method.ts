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

export type Tool = {
  id: string;
  name: string;
  full: string;
  lesson: number;
};

export const LESSONS = lessonsJson as unknown as Lesson[];

export const PHASES: Phase[] = [
  { id: "I", name: "Foundation", sub: "The 8 Timaci Steps", lessons: [1, 2, 3, 4, 5, 6, 7, 8] },
  { id: "II", name: "Launch", sub: "Profile, apps & first dates", lessons: [9, 10, 11, 12] },
  { id: "III", name: "Decide & Commit", sub: "From dating to exclusivity", lessons: [13, 14, 15] },
  { id: "IV", name: "Build & Sustain", sub: "Grow, repair, maintain", lessons: [16, 17, 18, 19, 20] },
];

/** The 8 client worksheets, one per Foundation lesson. Interactive pages come in a later phase. */
export const TOOLS: Tool[] = [
  { id: "drit", name: "DRiT", full: "Daily Respect in Treatment", lesson: 1 },
  { id: "gifts", name: "Natural Gifts", full: "What you naturally bring", lesson: 2 },
  { id: "top5", name: "Top 5 Needs", full: "Your relationship structure", lesson: 3 },
  { id: "qualities", name: "Relationship Qualities", full: "Manifestation list", lesson: 4 },
  { id: "timeframe", name: "Time Frame", full: "Your relationship timeline", lesson: 5 },
  { id: "kiskii", name: "Kiskii™", full: "Check-in & conversation", lesson: 6 },
  { id: "rencya", name: "Rencya™", full: "7 Keys of Alignment", lesson: 7 },
  { id: "believer", name: "Ready / Believer", full: "Timaci identity", lesson: 8 },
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

export const lessonByN = (n: number) => LESSONS.find((l) => l.n === n);
export const phaseOf = (n: number) => PHASES.find((p) => p.lessons.includes(n));
export const toolFor = (n: number) => TOOLS.find((t) => t.lesson === n);
export const pad = (n: number) => String(n).padStart(2, "0");
