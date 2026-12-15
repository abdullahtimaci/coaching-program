// Production settings check, shared by next.config.ts (fails the Vercel Production build) and
// scripts/prelaunch-check.ts. Without live Clerk keys the portal would fall back to demo mode,
// where anyone can switch to the admin role, so production must never build without them.
// Messages name the variable only; they never include its value.

export type Env = Record<string, string | undefined>;

export function productionEnvProblems(env: Env): string[] {
  const problems: string[] = [];
  const pk = env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  const sk = env.CLERK_SECRET_KEY ?? "";
  const wh = env.CLERK_WEBHOOK_SIGNING_SECRET ?? "";

  if (!pk) problems.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set (the portal would run in demo mode, with no sign-in).");
  else if (!pk.startsWith("pk_live_")) problems.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not a live key (expected pk_live_…, from the Clerk Production instance).");
  if (!sk) problems.push("CLERK_SECRET_KEY is not set.");
  else if (!sk.startsWith("sk_live_")) problems.push("CLERK_SECRET_KEY is not a live key (expected sk_live_…).");
  if (!wh) problems.push("CLERK_WEBHOOK_SIGNING_SECRET is not set (new users would not reach the database).");
  else if (!wh.startsWith("whsec_")) problems.push("CLERK_WEBHOOK_SIGNING_SECRET does not look like a Clerk signing secret (expected whsec_…).");

  for (const name of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"] as const) {
    const v = env[name] ?? "";
    if (!v) problems.push(`${name} is not set.`);
    else if (!/^postgres(ql)?:\/\//.test(v)) problems.push(`${name} is not a postgres:// connection string.`);
  }
  const host = (v?: string) => { try { return v ? new URL(v).hostname : ""; } catch { return ""; } };
  const staging = host(env.STAGING_DATABASE_URL);
  if (staging && [env.DATABASE_URL, env.DATABASE_URL_UNPOOLED].some((v) => host(v).replace("-pooler", "") === staging.replace("-pooler", ""))) {
    problems.push("The production database is the staging database (same host). Production needs its own Neon project or branch.");
  }
  return problems;
}
