// Plain JS so both the app and scripts/handout-flags.mjs use the same rules.
// These decide which lesson lines are hidden in the CLIENT view. Coaches always see
// the full lesson text, and src/data/lessons.json is never edited.

/** Sections shown in the Client handout. */
export const CLIENT_SECTIONS = ["objective", "exercise", "realization", "commitment"];

/**
 * A coach-facing lead-in: an instruction to the coach that introduces what follows,
 * e.g. "Ask the client to complete the following:", "The client should realize:",
 * "The client writes:". Labels a client can read as-is ("Client decision:", "Exercise: ...") are kept.
 */
export const COACH_LEAD_IN = /^(Ask the client|The client|Then (ask|have) the client)\b.*:$/;

/** Objective text written to the coach ("Help the client...", "The objective of this lesson is to teach the client..."). */
export const COACH_OBJECTIVE = /\bthe client\b/i;

/**
 * Prompts for the coach to evaluate the client's practice, reviewed by hand
 * (IDs: lesson.section.lineIndex). Client self-check prompts are not listed.
 */
export const COACH_EVALUATION_IDS = new Set([
  "6.exercise.7", // Lesson 06 · "Reflection: Did this person engage clearly, avoid the questions, or dismiss the process?"
]);

/** Stable ID for a lesson line: "<lesson>.<section>.<line index>", e.g. "1.exercise.0". */
export const lineId = (n, section, index) => `${n}.${section}.${index}`;

/** Why a line is hidden from clients, or null if clients see it. */
export function hiddenReason(n, section, index, text) {
  if (section === "objective" && COACH_OBJECTIVE.test(text)) return "objective";
  if (COACH_EVALUATION_IDS.has(lineId(n, section, index))) return "evaluation";
  if (COACH_LEAD_IN.test(text)) return "lead-in";
  return null;
}
