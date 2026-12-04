// Grow Your Practice storage on a real Postgres (PGlite) with the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import type { Db, Viewer } from "../src/lib/clients-repo";
import { DEFAULT_PROFILE, getGrowth, saveProfile, setPlaybookDone } from "../src/lib/growth-repo";

const anna: Viewer = { userId: "user_anna", role: "coach" };
const ben: Viewer = { userId: "user_ben", role: "coach" };
const client: Viewer = { userId: "user_dani", role: "client" };
let db: Db;

before(async () => {
  const pg = drizzle(new PGlite(), { schema });
  await migrate(pg, { migrationsFolder: "drizzle" });
  db = pg as unknown as Db;
});

test("a new coach starts from the default profile", async () => {
  const g = await getGrowth(db, anna);
  assert.equal(g.headline, DEFAULT_PROFILE.headline);
  assert.deepEqual(g.playbookDone, []);
});

test("profile saves with prices clamped to the licensed ranges on the server", async () => {
  await saveProfile(db, anna, {
    headline: "Love with structure",
    niche: "x".repeat(500),
    story: 42,
    packages: { clarity: { on: true, price: 500 }, circle: { on: true, price: 999 }, evil: { on: true, price: 1 } },
  });
  const g = await getGrowth(db, anna);
  assert.equal(g.headline, "Love with structure");
  assert.equal(g.niche.length, 200, "niche capped");
  assert.equal(g.story, "", "non-string story dropped");
  assert.deepEqual(g.packages.clarity, { on: true, price: 1195 }, "dead-zone price snapped into range");
  assert.deepEqual(g.packages.circle, { on: true, price: 199 }, "Circle capped at $199/month");
  assert.ok(!("evil" in g.packages));
});

test("each coach has their own record", async () => {
  assert.equal((await getGrowth(db, ben)).headline, DEFAULT_PROFILE.headline);
  await setPlaybookDone(db, ben, 3, true);
  assert.deepEqual((await getGrowth(db, anna)).playbookDone, []);
  assert.deepEqual((await getGrowth(db, ben)).playbookDone, [3]);
});

test("playbook progress toggles and validates lesson numbers", async () => {
  await setPlaybookDone(db, anna, 2, true);
  await setPlaybookDone(db, anna, 1, true);
  await setPlaybookDone(db, anna, 2, true);
  assert.deepEqual(await setPlaybookDone(db, anna, 5, true), [1, 2, 5]);
  assert.deepEqual(await setPlaybookDone(db, anna, 2, false), [1, 5]);
  await assert.rejects(setPlaybookDone(db, anna, 13, true), /Unknown Playbook lesson/);
  assert.equal((await getGrowth(db, anna)).headline, "Love with structure", "profile untouched by progress");
});

test("clients can't read or write Grow data", async () => {
  await assert.rejects(getGrowth(db, client), /Only coaches/);
  await assert.rejects(saveProfile(db, client, { headline: "x" }), /Only coaches/);
  await assert.rejects(setPlaybookDone(db, client, 1, true), /Only coaches/);
});
