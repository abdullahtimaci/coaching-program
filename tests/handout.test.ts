// Which lesson lines clients see. Coaches always see the full lesson.
import assert from "node:assert/strict";
import { test } from "node:test";
import { clientVisible, toHandout } from "../src/lib/handout";
import { LESSONS } from "../src/lib/method";

const lesson = (n: number) => LESSONS.find((l) => l.n === n)!;
const visible = (n: number, k: "objective" | "exercise" | "realization" | "commitment") =>
  clientVisible(toHandout(n, k, lesson(n).sections[k] ?? []));

test("every lesson's coach-facing Objective is hidden from clients", () => {
  for (const l of LESSONS) assert.deepEqual(visible(l.n, "objective"), [], `lesson ${l.n}`);
});

test("Lesson 06 reflection (coach evaluation) is hidden; the Kiskii steps stay", () => {
  const ex = visible(6, "exercise");
  assert.ok(!ex.some((x) => x.includes("Did this person engage clearly")));
  assert.ok(!ex.some((x) => x.startsWith("Ask the client")), "lead-in hidden");
  assert.equal(ex.filter((x) => /^\d+\.\s/.test(x)).length, 6, "steps 1-6 remain");
});

test("client self-check prompts are kept", () => {
  assert.ok(visible(4, "exercise").some((x) => x.includes("Did this person align with the relationship I am creating?")));
  assert.ok(visible(13, "exercise").some((x) => x.includes("What did they say?")));
});

test("hidden lines carry their reason for the coach preview", () => {
  const flags = toHandout(6, "exercise", lesson(6).sections.exercise!).filter((x) => typeof x !== "string");
  assert.deepEqual(flags.map((f) => typeof f !== "string" && f.reason), ["lead-in", "evaluation"]);
});

test("lesson data itself is unchanged", () => {
  assert.ok(lesson(6).sections.exercise!.some((x) => x.includes("Did this person engage clearly")));
  assert.ok(lesson(1).sections.objective![0].startsWith("Help the client"));
});
