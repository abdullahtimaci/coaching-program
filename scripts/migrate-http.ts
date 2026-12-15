// Applies drizzle/ migrations to Neon over HTTP (the same driver the app uses).
// Alternative to `drizzle-kit migrate`, whose websocket connection can hang.
// Uses the same tracking table (drizzle.__drizzle_migrations), so the two are interchangeable.
// Run: npm run db:migrate:http
import { loadEnvConfig } from "@next/env";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

loadEnvConfig(process.cwd());

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const db = drizzle(neon(url));
  await migrate(db, { migrationsFolder: "drizzle" });
  const [r] = await neon(url)`select count(*)::int as n from drizzle.__drizzle_migrations`;
  console.log(`Migrations applied. Recorded: ${r.n}`);
}

main().catch((e) => {
  console.error("Migration failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
