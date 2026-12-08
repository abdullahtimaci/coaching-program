import type { ProfileData } from "@/components/ProfileView";
import { initialsOf } from "@/components/ProfileView";
import type { ClientRow } from "./clients-repo";
import { TOOLS, toolById } from "./tools";
import { EMPTY_ANSWERS, isCustom, sanitize, statusOf, type Answers } from "./worksheet";

/** Builds the profile from a roster row and the client's saved worksheet answers. */
export function profileFromAnswers(row: ClientRow, saved: Record<string, unknown>): ProfileData {
  const get = (id: string): Answers => {
    const tool = toolById(id);
    return tool && saved[id] ? sanitize(tool, saved[id]) : EMPTY_ANSWERS;
  };
  const drit = toolById("drit")!;
  const tf = toolById("timeframe");
  const top5 = get("top5").txt;
  const tfa = get("timeframe").txt;
  return {
    name: row.name,
    initials: initialsOf(row.name),
    stage: row.stage,
    identity: row.identity,
    note: row.note,
    lesson: row.currentLesson,
    top5: [top5.n3 ?? "", top5.n4 ?? "", top5.n5 ?? ""],
    drit: get("drit").sel.map((s) => ({ text: String(s), own: isCustom(drit, s) })),
    gifts: get("gifts").sel.map(String),
    timeframe: tf?.kind === "timeframe" ? tf.items.map((it) => [tfa[it], tfa[`${it}-n`]].filter(Boolean).join(" · ")) : [],
    tools: Object.fromEntries(TOOLS.map((t) => [t.id, statusOf(t, get(t.id))])),
  };
}
