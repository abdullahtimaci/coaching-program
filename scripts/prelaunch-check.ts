// Pre-launch check: run before merging staging into main. Read-only: it changes nothing.
//
//   npm run prelaunch -- .env.production.local [https://your-production-domain]
//
// The env file holds the PRODUCTION values (git-ignored, like every .env* file). Nothing secret
// is printed. Staging's database (DATABASE_URL in .env.local) is used only to make sure
// production does not point at it. Guide: docs/launch-guide.md.
import * as fs from "fs";
import { neon } from "@neondatabase/serverless";
import { createClerkClient } from "@clerk/nextjs/server";
import { productionEnvProblems, type Env } from "../src/lib/prod-env";

function readEnvFile(path: string): Env {
  const env: Env = {};
  for (const line of fs.readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return env;
}

let failed = 0;
const ok = (msg: string) => console.log("  PASS  " + msg);
const bad = (msg: string) => { failed++; console.log("  FAIL  " + msg); };
const todo = (msg: string) => console.log("  CHECK " + msg + " (by hand)");

async function main() {
  const [file, siteArg] = process.argv.slice(2);
  if (!file || !fs.existsSync(file)) {
    console.error("Usage: npm run prelaunch -- <production env file> [https://production-domain]");
    process.exit(2);
  }
  const env = readEnvFile(file);
  const staging = fs.existsSync(".env.local") ? readEnvFile(".env.local").DATABASE_URL : undefined;

  console.log("\n1. Production settings");
  const problems = productionEnvProblems({ ...env, STAGING_DATABASE_URL: staging });
  if (problems.length) problems.forEach(bad); else ok("Live Clerk keys, webhook secret and a separate production database are set.");

  console.log("\n2. Production database");
  const url = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
  if (url) {
    try {
      const sql = neon(url);
      const journal = JSON.parse(fs.readFileSync("drizzle/meta/_journal.json", "utf8")).entries.length as number;
      const [m] = await sql`select count(*)::int as n from drizzle.__drizzle_migrations`;
      if (m.n === journal) ok(`All ${journal} migrations applied.`);
      else bad(`${m.n} of ${journal} migrations applied. Run: DATABASE_URL_UNPOOLED='<production direct url>' npm run db:migrate:http`);
      const [u] = await sql`select count(*)::int as n from users`;
      ok(`Database reachable (${u.n} users).`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      bad(/__drizzle_migrations|does not exist/.test(msg)
        ? "No migrations applied yet. Run: DATABASE_URL_UNPOOLED='<production direct url>' npm run db:migrate:http"
        : "Cannot reach the production database (" + msg.replace(/postgres(ql)?:\/\/\S+/g, "<url>").slice(0, 120) + ").");
    }
  } else bad("No database URL to check.");

  console.log("\n3. Clerk production instance");
  if (env.CLERK_SECRET_KEY?.startsWith("sk_live_")) {
    try {
      const clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY });
      const users = await clerk.users.getUserList({ limit: 200 });
      const invites = await clerk.invitations.getInvitationList({ status: "pending", limit: 200 });
      const role = (m: unknown) => (m as { role?: string } | undefined)?.role;
      const admins = users.data.filter((u) => role(u.publicMetadata) === "admin").length;
      const adminInvites = invites.data.filter((i) => role(i.publicMetadata) === "admin").length;
      const testUsers = users.data.filter((u) => u.emailAddresses.some((e) => e.emailAddress.includes("+clerk_test"))).length;
      if (admins + adminInvites > 0) ok(`${admins} admin user(s), ${adminInvites} pending admin invitation(s).`);
      else bad('No admin yet. Clerk → Users → Invite, with public metadata {"role":"admin"}.');
      if (testUsers) bad(`${testUsers} +clerk_test test user(s) in the production instance. Remove them before launch.`);
      else ok("No test accounts in the production instance.");
    } catch (e) {
      bad("Clerk did not accept the secret key (" + (e instanceof Error ? e.message : String(e)).slice(0, 100) + ").");
    }
  } else bad("Skipped: no live Clerk secret key.");
  todo('Clerk → Configure → Restrictions → Sign-up mode is "Restricted"');
  todo('Clerk → Configure → Sessions → session token has {"metadata": "{{user.public_metadata}}"}');
  todo("Clerk → Webhooks: endpoint https://<domain>/api/webhooks/clerk with user.created, user.updated, user.deleted");

  console.log("\n4. Live site" + (siteArg ? ` (${siteArg})` : ""));
  if (siteArg) {
    const site = siteArg.replace(/\/$/, "");
    try {
      const home = await fetch(site + "/method/today", { redirect: "manual" });
      const loc = home.headers.get("location") || "";
      if (home.status >= 300 && home.status < 400 && /sign-in|clerk/.test(loc)) ok("Signed-out visitors are sent to sign-in.");
      else bad(`Signed-out /method/today returned ${home.status}${loc ? " → " + loc : ""}; expected a redirect to sign-in.`);
      const hook = await fetch(site + "/api/webhooks/clerk", { method: "POST", body: "{}" });
      if (hook.status === 400) ok("Webhook endpoint is live and rejects unsigned requests.");
      else bad(`Webhook endpoint returned ${hook.status}; expected 400 for an unsigned request.`);
    } catch (e) {
      bad("Could not reach " + site + " (" + (e instanceof Error ? e.message : String(e)).slice(0, 80) + ").");
    }
  } else console.log("  SKIP  Pass the production URL after the first deploy to check sign-in and the webhook.");

  console.log(failed ? `\n${failed} problem(s). Do not merge yet.\n` : "\nAll automatic checks passed. Finish the CHECK items, then merge.\n");
  process.exit(failed ? 1 : 0);
}

main();
