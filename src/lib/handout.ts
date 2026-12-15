import wording from "@/data/handout-wording.json";
import { hiddenReason, lineId, type HiddenReason } from "./handout-rules.mjs";

/** A line hidden from clients because it is written to the coach. */
export type FlaggedLine = { flag: true; id: string; text: string; reason: HiddenReason };
export type HandoutLine = string | FlaggedLine;

const clientWording = wording.lines as Record<string, string>;

/**
 * Client-handout version of a section: coach-facing lines (lead-ins, Objective text,
 * coach-evaluation prompts) are replaced by Anna's client wording when supplied,
 * otherwise kept as flags (shown to coaches previewing the handout, never to clients).
 */
export function toHandout(n: number, section: string, lines: string[]): HandoutLine[] {
  return lines.map((text, i) => {
    const id = lineId(n, section, i);
    if (clientWording[id]) return clientWording[id];
    const reason = hiddenReason(n, section, i, text);
    return reason ? { flag: true, id, text, reason } : text;
  });
}

/** The lines a client actually sees. */
export const clientVisible = (lines: HandoutLine[]) => lines.filter((x): x is string => typeof x === "string");
