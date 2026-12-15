import { test } from "node:test";
import assert from "node:assert/strict";
import { productionEnvProblems } from "../src/lib/prod-env";

const good = {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_abc",
  CLERK_SECRET_KEY: "sk_live_abc",
  CLERK_WEBHOOK_SIGNING_SECRET: "whsec_abc",
  DATABASE_URL: "postgresql://u:p@ep-prod-1-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require",
  DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-prod-1.us-east-2.aws.neon.tech/neondb?sslmode=require",
};

test("complete live settings pass", () => {
  assert.deepEqual(productionEnvProblems(good), []);
});

test("no Clerk key (demo mode) is refused", () => {
  const p = productionEnvProblems({ ...good, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: undefined });
  assert.equal(p.length, 1);
  assert.match(p[0], /demo mode/);
});

test("development (test) Clerk keys are refused", () => {
  const p = productionEnvProblems({ ...good, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_x", CLERK_SECRET_KEY: "sk_test_x" });
  assert.equal(p.length, 2);
});

test("missing webhook secret and database are refused", () => {
  const p = productionEnvProblems({ ...good, CLERK_WEBHOOK_SIGNING_SECRET: "", DATABASE_URL: "", DATABASE_URL_UNPOOLED: "mysql://x" });
  assert.equal(p.length, 3);
});

test("the staging database is refused as production (pooled or direct host)", () => {
  const staging = "postgresql://u:p@ep-prod-1.us-east-2.aws.neon.tech/neondb";
  assert.equal(productionEnvProblems({ ...good, STAGING_DATABASE_URL: staging }).length, 1);
  assert.deepEqual(productionEnvProblems({ ...good, STAGING_DATABASE_URL: "postgresql://u:p@ep-stage-9.aws.neon.tech/db" }), []);
});

test("messages never contain the secret values", () => {
  const p = productionEnvProblems({ ...good, CLERK_SECRET_KEY: "sk_test_SECRETVALUE", DATABASE_URL: "nope-SECRETVALUE" });
  assert.ok(p.length > 0);
  for (const m of p) assert.doesNotMatch(m, /SECRETVALUE/);
});
