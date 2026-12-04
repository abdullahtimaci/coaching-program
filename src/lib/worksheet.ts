// Worksheet answers: one shape for all 8 tools, validated the same way in the
// browser and on the server. Answers are stored only in the portal database
// (never in GoHighLevel; GHL may only receive completion status).
import type { Tool } from "./tools";

export type Answers = {
  /** Selected items (pick tools: item text; Kiskii: step index) */
  sel: (string | number)[];
  /** Free text and single choices, keyed per tool */
  txt: Record<string, string>;
};
export type ToolStatus = "done" | "active" | "todo";

export const EMPTY_ANSWERS: Answers = { sel: [], txt: {} };
export const STATUS_LABEL: Record<ToolStatus, string> = { done: "Complete", active: "In progress", todo: "Not started" };

const MAX_TEXT = 2000;
export const MAX_CUSTOM_LENGTH = 120;

/** Tidies a client-typed entry; returns the standard item if it matches one (case-insensitive). */
export function normalizeCustom(tool: Tool, raw: string): string | null {
  if (tool.kind !== "pick" || !tool.allowCustom) return null;
  const v = raw.replace(/\s+/g, " ").trim();
  if (v.length < 2 || v.length > MAX_CUSTOM_LENGTH) return null;
  return tool.items.find((it) => it.toLowerCase() === v.toLowerCase()) ?? v;
}

/** True for a selected entry the client typed themselves. */
export const isCustom = (tool: Tool, item: string | number) =>
  tool.kind === "pick" && typeof item === "string" && !tool.items.includes(item);
export const TIMEFRAME_CHOICES = ["Non-negotiable", "Open"] as const;
export const BELIEVER_CHOICES = ["Ready", "Believer"] as const;

/** Text keys each tool accepts. */
function textKeys(tool: Tool): Map<string, readonly string[] | null> {
  const m = new Map<string, readonly string[] | null>(); // null = free text, array = allowed values
  switch (tool.kind) {
    case "top5":
      ["n3", "n4", "n5"].forEach((k) => m.set(k, null));
      break;
    case "timeframe":
      tool.items.forEach((it) => {
        m.set(it, null);
        m.set(`${it}-n`, TIMEFRAME_CHOICES);
      });
      break;
    case "rencya":
      tool.keys.forEach((r) => m.set(r.k, null));
      break;
    case "believer":
      m.set("choice", BELIEVER_CHOICES);
      break;
  }
  return m;
}

/** Keeps only known items/keys, enforces selection limits and text length. */
export function sanitize(tool: Tool, raw: unknown): Answers {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof Answers, unknown>>;
  const rawSel = Array.isArray(input.sel) ? input.sel : [];
  const rawTxt = input.txt && typeof input.txt === "object" ? (input.txt as Record<string, unknown>) : {};

  let sel: (string | number)[] = [];
  if (tool.kind === "pick") {
    const seen = new Set<string>();
    for (const v of rawSel) {
      if (typeof v !== "string") continue;
      const item = tool.items.includes(v) ? v : normalizeCustom(tool, v);
      if (!item || seen.has(item.toLowerCase())) continue;
      seen.add(item.toLowerCase());
      sel.push(item);
    }
    if (tool.max) sel = sel.slice(0, tool.max);
  } else if (tool.kind === "kiskii") {
    sel = [...new Set(rawSel.filter((v): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < tool.steps.length))];
  }

  const txt: Record<string, string> = {};
  for (const [key, allowed] of textKeys(tool)) {
    const v = rawTxt[key];
    if (typeof v !== "string" || !v.trim()) continue;
    if (allowed && !allowed.includes(v)) continue;
    txt[key] = v.slice(0, MAX_TEXT);
  }
  return { sel, txt };
}

export function statusOf(tool: Tool, a: Answers): ToolStatus {
  const filled = (k: string) => Boolean(a.txt[k]?.trim());
  let done: boolean;
  switch (tool.kind) {
    case "pick":
      done = a.sel.length >= (tool.min ?? 1);
      break;
    case "kiskii":
      done = a.sel.length === tool.steps.length;
      break;
    case "top5":
      done = ["n3", "n4", "n5"].every(filled);
      break;
    case "timeframe":
      done = tool.items.every(filled);
      break;
    case "rencya":
      done = tool.keys.every((r) => filled(r.k));
      break;
    case "believer":
      done = filled("choice");
      break;
  }
  if (done) return "done";
  return a.sel.length || Object.keys(a.txt).length ? "active" : "todo";
}
