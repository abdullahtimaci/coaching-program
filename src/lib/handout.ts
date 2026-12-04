import wording from "@/data/handout-wording.json";
import { COACH_LEAD_IN, lineId } from "./handout-rules.mjs";

/** A line that was hidden from clients because it is written to the coach. */
export type FlaggedLine = { flag: true; id: string; text: string };
export type HandoutLine = string | FlaggedLine;

const clientWording = wording.lines as Record<string, string>;

/**
 * Client-handout version of a section: coach-facing lead-ins are replaced by
 * Anna's client wording when supplied, otherwise kept as flags (shown to coaches
 * previewing the handout, never to clients).
 */
export function toHandout(n: number, section: string, lines: string[]): HandoutLine[] {
  return lines.map((text, i) => {
    const id = lineId(n, section, i);
    if (clientWording[id]) return clientWording[id];
    return COACH_LEAD_IN.test(text) ? { flag: true, id, text } : text;
  });
}
