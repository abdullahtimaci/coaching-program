// Plain JS so both the app and scripts/handout-flags.mjs use the same rule.

/** Sections shown in the Client handout. */
export const CLIENT_SECTIONS = ["objective", "exercise", "realization", "commitment"];

/**
 * A coach-facing lead-in: an instruction to the coach that introduces what follows,
 * e.g. "Ask the client to complete the following:", "The client should realize:",
 * "The client writes:". Hidden in the Client handout and flagged for client wording.
 * Labels a client can read as-is ("Client decision:", "Exercise: ...") are kept.
 */
export const COACH_LEAD_IN = /^(Ask the client|The client|Then (ask|have) the client)\b.*:$/;

/** Stable ID for a lesson line: "<lesson>.<section>.<line index>", e.g. "1.exercise.0". */
export const lineId = (n, section, index) => `${n}.${section}.${index}`;
