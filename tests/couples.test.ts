// Couples Program on a real Postgres (PGlite) with the real migrations.
// Core rule (CLAUDE.md): each partner's private reflections are never visible to the other.
import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import { cancelInvite, createInvite, getClient, linkClientAccount, listClients, reassignClient, upsertUser, type Db, type Viewer } from "../src/lib/clients-repo";
import {
  completedCheckins, createCoupleInvite, getAgreement, getCheckin, getCoupleForUser, getOwnReflection, listDone,
  partnerHasReflected, saveOwnCheckin, saveOwnReflection, setDone, setOwnDrit, setOwnTop5, setRencya, type CoupleCtx,
} from "../src/lib/couples-repo";

const anna: Viewer = { userId: "user_anna", role: "coach" };
const ben: Viewer = { userId: "user_ben", role: "coach" };
const admin: Viewer = { userId: "user_admin", role: "admin" };
const SECRET_A = "Priya's private reflection: I worry about money.";
const SECRET_B = "Owen's private reflection: I want more time together.";
let db: Db;
let priya: CoupleCtx, owen: CoupleCtx, sam: CoupleCtx;
let priyaRow = "";

before(async () => {
  const pg = drizzle(new PGlite(), { schema });
  await migrate(pg, { migrationsFolder: "drizzle" });
  db = pg as unknown as Db;
  for (const [id, role, name] of [["user_anna", "coach", "Anna"], ["user_ben", "coach", "Ben"], ["user_admin", "admin", "Admin"]] as const)
    await upsertUser(db, { clerkUserId: id, role, name, email: `${id}@example.com` });
  const c = await createCoupleInvite(db, anna, { name: "Priya Shah", email: "priya@example.com" }, { name: "Owen Shah", email: "owen@example.com" });
  priyaRow = c.a.id;
  await linkClientAccount(db, { clerkUserId: "user_priya", email: "priya@example.com", clientRecordId: c.a.id });
  await linkClientAccount(db, { clerkUserId: "user_owen", email: "owen@example.com", clientRecordId: c.b.id });
  const c2 = await createCoupleInvite(db, ben, { name: "Sam Lee", email: "sam@example.com" }, { name: "Alex Lee", email: "alex@example.com" });
  await linkClientAccount(db, { clerkUserId: "user_sam", email: "sam@example.com", clientRecordId: c2.a.id });
  await createInvite(db, anna, { name: "Solo Single", email: "solo@example.com", stage: "Single" });
  await linkClientAccount(db, { clerkUserId: "user_solo", email: "solo@example.com" });
  priya = (await getCoupleForUser(db, "user_priya"))!;
  owen = (await getCoupleForUser(db, "user_owen"))!;
  sam = (await getCoupleForUser(db, "user_sam"))!;
});

describe("curriculum", () => {
  test("lessons are drafts until listed as reviewed", async () => {
    const { CP_LESSONS, REVIEWED_LESSONS, isDraftLesson } = await import("../src/lib/couples-data");
    assert.equal(CP_LESSONS.length, 24);
    for (const l of CP_LESSONS) assert.equal(isDraftLesson(l.n), !REVIEWED_LESSONS.includes(l.n));
  });
});

describe("linking", () => {
  test("partners are linked with their own slot and see each other's name", () => {
    assert.equal(priya.slot, "a");
    assert.equal(owen.slot, "b");
    assert.equal(priya.coupleId, owen.coupleId);
    assert.equal(priya.partner.firstName, "Owen");
    assert.equal(owen.partner.firstName, "Priya");
    assert.notEqual(sam.coupleId, priya.coupleId);
  });
  test("singles, coaches and strangers are not in a couple", async () => {
    assert.equal(await getCoupleForUser(db, "user_solo"), null);
    assert.equal(await getCoupleForUser(db, "user_anna"), null);
    assert.equal(await getCoupleForUser(db, "user_nobody"), null);
  });
  test("couple invite validation", async () => {
    await assert.rejects(createCoupleInvite(db, anna, { name: "X", email: "same@example.com" }, { name: "Y", email: "SAME@example.com" }), /own email/);
    await assert.rejects(createCoupleInvite(db, anna, { name: "New", email: "new@example.com" }, { name: "Dup", email: "priya@example.com" }), /already on a coach's roster/);
    assert.ok(!(await listClients(db, anna)).some((c) => c.email === "new@example.com"), "no half-created couple left behind");
  });
});

describe("private reflections", () => {
  test("each partner reads only their own reflection", async () => {
    await saveOwnReflection(db, priya, 1, SECRET_A);
    await saveOwnReflection(db, owen, 1, SECRET_B);
    assert.equal(await getOwnReflection(db, priya, 1), SECRET_A);
    assert.equal(await getOwnReflection(db, owen, 1), SECRET_B);
    assert.equal(await getOwnReflection(db, owen, 2), "");
  });

  test("the partner only learns WHETHER the other wrote, never the text", async () => {
    assert.equal(await partnerHasReflected(db, owen, 1), true);
    assert.equal(await partnerHasReflected(db, owen, 2), false);
    assert.equal(typeof (await partnerHasReflected(db, owen, 1)), "boolean");
  });

  test("nothing Owen can reach contains Priya's text (and vice versa)", async () => {
    const month = "2026-12";
    for (const [ctx, other] of [[owen, SECRET_A], [priya, SECRET_B]] as const) {
      const reachable = await Promise.all([
        getOwnReflection(db, ctx, 1), partnerHasReflected(db, ctx, 1), getAgreement(db, ctx), listDone(db, ctx),
        getCheckin(db, ctx, month), completedCheckins(db, ctx), getCoupleForUser(db, ctx.userId),
      ]);
      assert.ok(!JSON.stringify(reachable).includes(other), `${ctx.me.firstName} must not see the other reflection`);
    }
  });

  test("another couple can't see this couple's reflections", async () => {
    assert.equal(await getOwnReflection(db, sam, 1), "");
    assert.equal(await partnerHasReflected(db, sam, 1), false);
  });

  test("reflections are capped, and clearing one deletes it", async () => {
    await saveOwnReflection(db, priya, 3, "x".repeat(9000));
    assert.equal((await getOwnReflection(db, priya, 3)).length, 5000);
    await saveOwnReflection(db, priya, 3, "   ");
    assert.equal(await partnerHasReflected(db, owen, 3), false);
    await assert.rejects(saveOwnReflection(db, priya, 25, "x"), /Unknown lesson/);
  });
});

describe("shared progress, agreement and check-ins", () => {
  test("lessons completed together are shared", async () => {
    await setDone(db, priya, 1, true);
    await setDone(db, owen, 2, true);
    assert.deepEqual(await listDone(db, owen), [1, 2]);
    assert.deepEqual(await setDone(db, owen, 1, false), [2]);
    assert.deepEqual(await listDone(db, sam), []);
  });

  test("each partner edits only their own Top 5 and DRiT; limits hold", async () => {
    await setOwnTop5(db, priya, ["Trust", "Playfulness", "Shared vision", "Adventure", "Not a quality"]);
    const ag = await setOwnTop5(db, owen, ["Stability", "Trust"]);
    assert.deepEqual(ag.top5.a, ["Trust", "Playfulness", "Shared vision"], "max 3, unknown dropped");
    assert.deepEqual(ag.top5.b, ["Stability", "Trust"], "Owen's own slot");
    const d = await setOwnDrit(db, owen, ["Acts as a partner", "hack", "Acts as a partner"]);
    assert.deepEqual(d.drit.b, ["Acts as a partner"]);
    assert.deepEqual(d.drit.a, [], "Priya's DRiT untouched");
  });

  test("Rencya status is shared and validated", async () => {
    await setRencya(db, priya, "Money", "differ");
    assert.equal((await getAgreement(db, owen)).rencya.Money, "differ");
    await assert.rejects(setRencya(db, owen, "Politics", "agree"), /Unknown Rencya key/);
    await assert.rejects(setRencya(db, owen, "Money", "maybe"), /Unknown status/);
  });

  test("check-in: own ratings saved, partner's visible, completed months counted", async () => {
    const r = await saveOwnCheckin(db, priya, "2026-12", [5, 4, 3, 9, "x"]);
    assert.deepEqual(r.mine, [5, 4, 3, 0, 0], "out-of-range ratings cleared");
    assert.deepEqual((await getCheckin(db, owen, "2026-12")).theirs, [5, 4, 3, 0, 0]);
    assert.equal(await completedCheckins(db, owen), 0);
    await saveOwnCheckin(db, priya, "2026-12", [5, 4, 3, 2, 1]);
    await saveOwnCheckin(db, owen, "2026-12", [4, 4, 4, 4, 4]);
    assert.equal(await completedCheckins(db, priya), 1);
    await assert.rejects(getCheckin(db, priya, "2026-13"), /Unknown month/);
  });
});

describe("roster", () => {
  test("cancelling a couple's invite cancels both partners; refused once one has joined", async () => {
    const c = await createCoupleInvite(db, anna, { name: "Kim Park", email: "kim@example.com" }, { name: "Lee Park", email: "lee@example.com" });
    assert.equal((await cancelInvite(db, anna, c.b.id)).length, 0, "no Clerk invitation IDs recorded in tests");
    const emails = (await listClients(db, anna)).map((x) => x.email);
    assert.ok(!emails.includes("kim@example.com") && !emails.includes("lee@example.com"), "both partners removed");
    const d = await createCoupleInvite(db, anna, { name: "Ana Ruiz", email: "ana@example.com" }, { name: "Tom Ruiz", email: "tom@example.com" });
    await linkClientAccount(db, { clerkUserId: "user_ana", email: "ana@example.com", clientRecordId: d.a.id });
    await assert.rejects(cancelInvite(db, anna, d.b.id), /partner has already joined/);
  });

  test("admin reassigning one partner moves the whole couple", async () => {
    await reassignClient(db, admin, priyaRow, "user_ben");
    const bens = (await listClients(db, ben)).map((c) => c.email);
    assert.ok(bens.includes("priya@example.com") && bens.includes("owen@example.com"));
    assert.equal(await getClient(db, anna, priyaRow), null);
    const [c] = await db.select().from(schema.couples).where(eq(schema.couples.id, priya.coupleId));
    assert.equal(c.coachUserId, "user_ben", "couple record moved too");
    const { listReassignments } = await import("../src/lib/clients-repo");
    const log = await listReassignments(db, admin);
    assert.deepEqual(log.map((e) => e.clientName).sort(), ["Owen Shah", "Priya Shah"], "one log entry per partner");
    assert.ok(log.every((e) => e.fromCoach === "Anna" && e.toCoach === "Ben" && e.admin === "Admin"));
  });
});
