// Worksheet answer validation (shared by browser and server).
import assert from "node:assert/strict";
import { test } from "node:test";
import { toolById } from "../src/lib/tools";
import { isCustom, normalizeCustom, sanitize, statusOf } from "../src/lib/worksheet";

const drit = toolById("drit")!;
const gifts = toolById("gifts")!;
const kiskii = toolById("kiskii")!;
const timeframe = toolById("timeframe")!;
const believer = toolById("believer")!;
const rencya = toolById("rencya")!;
const items = drit.kind === "pick" ? drit.items : [];

test("DRiT: standard items, capped at 7, unknown non-strings dropped", () => {
  assert.equal(sanitize(drit, { sel: [...items.slice(0, 8), 42, null] }).sel.length, 7);
  assert.deepEqual(sanitize(drit, { sel: [items[0], items[0]] }).sel, [items[0]]);
});

test("DRiT: custom entries are kept, tidied, deduped, and count toward 7", () => {
  const a = sanitize(drit, { sel: ["  Texts me   when he lands ", "texts me when he lands", ...items.slice(0, 7)] });
  assert.equal(a.sel[0], "Texts me when he lands");
  assert.equal(a.sel.length, 7, "custom + standard capped at 7");
  assert.ok(isCustom(drit, a.sel[0]));
  assert.ok(!isCustom(drit, a.sel[1]));
});

test("DRiT: typing a standard item selects the standard one", () => {
  assert.equal(normalizeCustom(drit, "acts AS a partner"), "Acts as a partner");
  assert.equal(normalizeCustom(drit, "x"), null, "too short");
  assert.equal(normalizeCustom(drit, "y".repeat(121)), null, "too long");
});

test("custom entries only where allowed (Natural Gifts is a fixed list)", () => {
  assert.deepEqual(sanitize(gifts, { sel: ["Made-up gift"] }).sel, []);
  assert.equal(normalizeCustom(gifts, "Made-up gift"), null);
});

test("status: DRiT 4 in progress, 5 complete (custom counts)", () => {
  assert.equal(statusOf(drit, sanitize(drit, { sel: items.slice(0, 4) })), "active");
  assert.equal(statusOf(drit, sanitize(drit, { sel: [...items.slice(0, 4), "My own behavior"] })), "done");
  assert.equal(statusOf(rencya, { sel: [], txt: {} }), "todo");
});

test("other tools: indices, allowed choices, text caps, junk input", () => {
  assert.deepEqual(sanitize(kiskii, { sel: [0, 4, 5, -1, "2", 1.5, 0] }).sel, [0, 4]);
  assert.deepEqual(
    sanitize(timeframe, { txt: { Marriage: "2 years", "Marriage-n": "Maybe", "Children-n": "Open", evil: "x" } }).txt,
    { Marriage: "2 years", "Children-n": "Open" },
  );
  assert.deepEqual(sanitize(believer, { txt: { choice: "Admin" } }).txt, {});
  assert.equal(statusOf(believer, sanitize(believer, { txt: { choice: "Believer" } })), "done");
  assert.equal(sanitize(rencya, { txt: { Money: "x".repeat(5000) } }).txt.Money.length, 2000);
  assert.deepEqual(sanitize(rencya, "DROP TABLE"), { sel: [], txt: {} });
});
