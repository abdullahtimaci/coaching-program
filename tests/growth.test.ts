// Grow Your Practice storage on a real Postgres (PGlite) with the real migrations.
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import type { Db, Viewer } from "../src/lib/clients-repo";
import { DEFAULT_PROFILE, getGrowth, publishProfile, saveProfile, setPlaybookDone } from "../src/lib/growth-repo";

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

test("publishing: needs a saved, complete draft with a photo; later edits stay a draft", async () => {
  const carol: Viewer = { userId: "user_carol", role: "coach" };
  await assert.rejects(publishProfile(db, carol, { hasPhoto: true, url: "https://img/x.jpg" }), /Save your profile draft first/);
  await saveProfile(db, carol, { ...DEFAULT_PROFILE });
  await assert.rejects(publishProfile(db, carol, { hasPhoto: false, url: null }), /Missing: Profile photo/);
  await saveProfile(db, carol, { ...DEFAULT_PROFILE, packages: { strategy: { on: true, price: 200 } } });
  await assert.rejects(publishProfile(db, carol, { hasPhoto: true, url: "https://img/x.jpg" }), /At least 3 packages/);
  await saveProfile(db, carol, { ...DEFAULT_PROFILE, packages: { ...DEFAULT_PROFILE.packages, clarity: { on: true, price: 1295 } } });
  const r = await publishProfile(db, carol, { hasPhoto: true, url: "https://img/x.jpg" });
  assert.equal(r.published.packages.clarity.price, 1295);
  assert.equal(r.published.photoUrl, "https://img/x.jpg");
  await saveProfile(db, carol, { ...DEFAULT_PROFILE, headline: "A new draft headline", packages: { ...DEFAULT_PROFILE.packages, clarity: { on: true, price: 1495 } } });
  const g = await getGrowth(db, carol);
  assert.equal(g.headline, "A new draft headline", "draft updated");
  assert.equal(g.published?.headline, DEFAULT_PROFILE.headline, "published version unchanged by draft edits");
  assert.equal(g.published?.packages.clarity.price, 1295, "published price unchanged until the next publish");
  assert.ok(g.publishedAt);
  await assert.rejects(publishProfile(db, client, { hasPhoto: true, url: null }), /Only coaches/);
});

test("profile checklist: 100% requires the photo", async () => {
  const { profileChecklist } = await import("../src/lib/profile-rules");
  const full = { ...DEFAULT_PROFILE };
  assert.equal(profileChecklist(full, false).percent, 80);
  assert.equal(profileChecklist(full, false).complete, false);
  assert.equal(profileChecklist(full, true).percent, 100);
});

test("clients can't read or write Grow data", async () => {
  await assert.rejects(getGrowth(db, client), /Only coaches/);
  await assert.rejects(saveProfile(db, client, { headline: "x" }), /Only coaches/);
  await assert.rejects(setPlaybookDone(db, client, 1, true), /Only coaches/);
});
