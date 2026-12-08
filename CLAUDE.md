# Timaci portal

Coach portal for timaci.pro: The Timaci Method, Grow Your Practice, and the
Couples Program. Next.js (App Router) + TypeScript.

## Source of truth
- design-reference/README.md: tokens, every screen, data, and business rules.
- Prototype JSX: design-reference/portal/ and design-reference/couples/.
- Lesson content: src/data/lessons.json (real content, do not edit text).

## Rules
- Use the tokens in src/styles/tokens.css. White page backgrounds, black text,
  no purple backgrounds. The gradient is for accents only.
- Grow Your Practice content is draft. Show the "Draft content" note once for the section (Growth Home).
- Worksheet answers are stored only in the portal database, never in GoHighLevel.
- Couples: each partner's private reflections are never visible to the other.
- Pricing: no product priced between $200 and $1,000. Subscriptions $199/month or less.
- Do not build pricing or payments yet. Anna has open decisions on them.

## Auth and data
- Clerk for sign-in; role = Clerk public metadata `role` (coach | client | admin).
  Route rules live in src/lib/access.ts (used by src/proxy.ts and RoleGate).
- No Clerk key = demo mode with the sidebar role switch. Setup: docs/setup-auth-and-database.md.
- Neon Postgres via Drizzle (src/db). Migrations in drizzle/.
- Roster: coaches invite and see only their own clients; admins see all and reassign.
  Enforced in src/lib/clients-repo.ts; `npm test` covers it (PGlite, in memory).
- Client handout hides coach-facing lead-ins; wording goes in src/data/handout-wording.json.
  Regenerate docs/handout-wording-needed.md with `npm run handout:flags`.
- Package prices: src/lib/pricing.ts (licensed ranges, dead zone, $199/mo cap; tested).
  The builder only bounds prices; nothing is published or charged.
- Couples Program (/couples, mobile-first): partners' reflections are read only by their
  author (src/lib/couples-repo.ts, tests/couples.test.ts). Coaches get a read-only preview.
- Production: Vercel Production builds fail without live Clerk keys, webhook secret and DB URLs
  (src/lib/prod-env.ts, checked in next.config.ts). Launch steps: docs/launch-guide.md; `npm run prelaunch`.

## Git
- Work on the `staging` branch. Commit per screen with a clear message.
- Push to origin staging. Never push to main without asking.
