// Roster access rules against a real Postgres (PGlite, in memory) with the real migrations.
import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "../src/db/schema";
import {
  RosterError, cancelInvite, clientAnswers, createInvite, getClient, linkClientAccount,
  listClients, listCoaches, reassignClient, updateClient, upsertUser, type Db, type Viewer,
} from "../src/lib/clients-repo";

const anna: Viewer = { userId: "user_anna", role: "coach" };
const ben: Viewer = { userId: "user_ben", role: "coach" };
const admin: Viewer = { userId: "user_admin", role: "admin" };
const dani: Viewer = { userId: "user_dani", role: "client" };
let db: Db;

before(async () => {
  const pg = drizzle(new PGlite(), { schema });
  await migrate(pg, { migrationsFolder: "drizzle" });
  db = pg as unknown as Db;
  await upsertUser(db, { clerkUserId: "user_anna", role: "coach", name: "Anna Goodwin", email: "anna@example.com" });
  await upsertUser(db, { clerkUserId: "user_ben", role: "coach", name: "Ben Coach", email: "ben@example.com" });
  await upsertUser(db, { clerkUserId: "user_admin", role: "admin", name: "Admin", email: "admin@example.com" });
});

describe("roster", () => {
  let daniId = "";
  let theoId = "";

  test("coaches invite clients; email is normalised and validated", async () => {
    const d = await createInvite(db, anna, { name: " Danielle Moreau ", email: "Dani@Example.com", stage: "Single" });
    daniId = d.id;
    assert.equal(d.email, "dani@example.com");
    assert.equal(d.name, "Danielle Moreau");
    assert.equal(d.coachUserId, "user_anna");
    theoId = (await createInvite(db, ben, { name: "Theo Barros", email: "theo@example.com", stage: "Dating" })).id;
    await assert.rejects(createInvite(db, anna, { name: "X", email: "not-an-email", stage: "Single" }), RosterError);
    await assert.rejects(createInvite(db, ben, { name: "Dup", email: "DANI@example.com", stage: "Single" }), /already on a coach's roster/);
  });

  test("clients cannot invite or read the roster", async () => {
    await assert.rejects(createInvite(db, dani, { name: "Y", email: "y@example.com", stage: "Single" }), RosterError);
    assert.deepEqual(await listClients(db, dani), []);
    assert.equal(await getClient(db, dani, daniId), null);
  });

  test("coaches only see their own clients; admins see all", async () => {
    assert.deepEqual((await listClients(db, anna)).map((c) => c.name), ["Danielle Moreau"]);
    assert.deepEqual((await listClients(db, ben)).map((c) => c.name), ["Theo Barros"]);
    const all = await listClients(db, admin);
    assert.equal(all.length, 2);
    assert.equal(all.find((c) => c.name === "Theo Barros")?.coachName, "Ben Coach");
    assert.equal(await getClient(db, ben, daniId), null, "Ben can't open Anna's client");
    assert.equal(await getClient(db, anna, "not-a-uuid"), null);
  });

  test("coaches update only their own clients, within limits", async () => {
    await updateClient(db, anna, daniId, { stage: "Dating", currentLesson: 6, identity: "Believer", note: "Kiskii next" });
    const d = await getClient(db, anna, daniId);
    assert.equal(d?.stage, "Dating");
    assert.equal(d?.currentLesson, 6);
    assert.equal(d?.identity, "Believer");
    await assert.rejects(updateClient(db, ben, daniId, { currentLesson: 2 }), /not found/);
    await assert.rejects(updateClient(db, anna, daniId, { currentLesson: 21 }), /1 to 20/);
    await assert.rejects(updateClient(db, anna, daniId, { stage: "Married" }), /Unknown stage/);
  });

  test("only admins reassign, and only to coaches", async () => {
    await assert.rejects(reassignClient(db, anna, daniId, "user_ben"), /Only admins/);
    await assert.rejects(reassignClient(db, admin, daniId, "user_dani"), /isn't a coach/);
    await reassignClient(db, admin, daniId, "user_ben");
    assert.equal(await getClient(db, anna, daniId), null, "Anna loses access after reassignment");
    assert.equal((await getClient(db, ben, daniId))?.name, "Danielle Moreau");
    assert.equal((await listCoaches(db)).length, 3);
    await reassignClient(db, admin, daniId, "user_anna");
  });

  test("reassignment: stale and no-op moves refused; every move is logged with admin and both coaches", async () => {
    const { listReassignments } = await import("../src/lib/clients-repo");
    await assert.rejects(reassignClient(db, admin, daniId, "user_ben", "user_ben"), /coach changed since you opened/);
    await assert.rejects(reassignClient(db, admin, daniId, "user_anna", "user_anna"), /already has this client/);
    const log = await listReassignments(db, admin);
    assert.equal(log.length, 2, "the two moves from the previous test (to Ben and back)");
    assert.deepEqual([log[0].fromCoach, log[0].toCoach, log[0].admin, log[0].clientName], ["Ben Coach", "Anna Goodwin", "Admin", "Danielle Moreau"]);
    assert.deepEqual([log[1].fromCoach, log[1].toCoach], ["Anna Goodwin", "Ben Coach"]);
    assert.ok(log[0].at >= log[1].at, "newest first");
    await assert.rejects(listReassignments(db, anna), /Only admins/);
  });

  test("sign-up links the account by invite record ID (or email), once", async () => {
    assert.equal(await linkClientAccount(db, { clerkUserId: "user_dani", email: "other@example.com", clientRecordId: daniId }), daniId);
    assert.equal((await getClient(db, anna, daniId))?.clientUserId, "user_dani");
    assert.equal(await linkClientAccount(db, { clerkUserId: "user_evil", email: "dani@example.com" }), null, "already claimed");
    assert.equal(await linkClientAccount(db, { clerkUserId: "user_theo", email: "THEO@example.com" }), theoId, "email fallback");
  });

  test("joined clients can't be cancelled; pending invites can, by their coach", async () => {
    await assert.rejects(cancelInvite(db, anna, daniId), /already joined/);
    const p = await createInvite(db, anna, { name: "Pending", email: "pending@example.com", stage: "Single" });
    await assert.rejects(cancelInvite(db, ben, p.id), /not found/);
    await cancelInvite(db, anna, p.id);
    assert.equal(await getClient(db, anna, p.id), null);
  });

  test("worksheet answers are visible to the client's own coach only", async () => {
    await db.insert(schema.worksheetAnswers).values({ clerkUserId: "user_dani", toolId: "drit", answers: { sel: ["Acts as a partner"], txt: {} }, status: "active" });
    assert.deepEqual(Object.keys(await clientAnswers(db, anna, daniId)), ["drit"]);
    assert.deepEqual(await clientAnswers(db, ben, daniId), {});
    assert.deepEqual(Object.keys(await clientAnswers(db, admin, daniId)), ["drit"]);
  });

  test("admin overview: totals, rosters, unassigned clients and stages; admins only", async () => {
    const { adminOverview } = await import("../src/lib/admin-repo");
    // A client whose coach account no longer exists in users
    await createInvite(db, { userId: "user_gone", role: "coach" }, { name: "Orphan Client", email: "orphan@example.com", stage: "Single" });
    const o = await adminOverview(db, admin);
    assert.equal(o.totals.coaches, 2, "Anna and Ben (admins not counted as coaches)");
    assert.equal(o.totals.clients, 3);
    assert.equal(o.totals.active, 2);
    assert.equal(o.totals.invited, 1);
    assert.deepEqual(o.coaches.map((c) => [c.name, c.clients.length]), [["Anna Goodwin", 1], ["Ben Coach", 1]]);
    assert.deepEqual(o.unassigned.map((c) => c.name), ["Orphan Client"]);
    assert.deepEqual(o.byStage.Dating.map((c) => c.name).sort(), ["Danielle Moreau", "Theo Barros"]);
    assert.deepEqual(o.byStage.Single.map((c) => c.name), ["Orphan Client"]);
    assert.deepEqual(o.byStage.Couple, []);
    await assert.rejects(adminOverview(db, anna), /Only admins/);
    await assert.rejects(adminOverview(db, dani), /Only admins/);
  });
});
