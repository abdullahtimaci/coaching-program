# Production checklist

Everything needed to move the portal from staging to production. Nothing here has been
done for production yet. Staging runs on the Clerk **development** instance and the staging
Neon database. See `docs/setup-auth-and-database.md` for how each piece works.

Owners: **Abdullah** (developer) · **Anna** (Timaci, business decisions and billing).

**How-to:** `docs/launch-guide.md` (click-by-click). **Check:** `npm run prelaunch -- .env.production.local`.
**Safety net:** a Vercel Production build fails, and publishes nothing, until steps 1, 4 and 5 are set
(live Clerk keys, webhook secret, database URLs). See `src/lib/prod-env.ts`.

Status values: Not started · Blocked (by another step) · Not chosen · Needs approval.

## Order

1. Domain (step 8, done: portal.timaci.pro) → 2. Vercel plan (step 6) → 3. Clerk production instance (steps 1–3) →
4. Database (step 4) → 5. Webhook (step 5) → 6. Merge to main (step 9) → 7. Review accounts (step 7).

The Clerk production instance and its webhook need the domain first: Clerk issues
production keys only for a domain you own and verify with DNS records.

## Steps

| # | Step | Exact setting | Owner | Status |
|---|---|---|---|---|
| 1 | **Live Clerk keys** | Clerk dashboard → create the **Production** instance for the app. Vercel → Project → Settings → Environment Variables, **Production** scope only: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` = `pk_live_…`, `CLERK_SECRET_KEY` = `sk_live_…`. Preview/staging keeps the `pk_test_` / `sk_test_` development keys. Optional (also set in code, `src/app/layout.tsx`): `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/method/today`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/method/today`. | Abdullah | Not started (domain chosen) |
| 2 | **Invite-only production instance** | Production instance → Configure → Restrictions → **Sign-up mode: Restricted**. Sign-in method: email verification code (same as development). Invite the first admin from Users → Invite with public metadata `{"role":"admin"}`; coaches the same way with `{"role":"coach"}`. Coaches invite clients from the portal's Clients page. | Abdullah (Anna names the first admins/coaches) | Not started |
| 3 | **Session token setting** | Production instance → Configure → Sessions → Customize session token: `{"metadata": "{{user.public_metadata}}"}`. Settings are **not** copied from the development instance. Without this claim, `src/proxy.ts` treats every user as a client. | Abdullah | Not started (done on development) |
| 4 | **Production database and 7 migrations** | Neon → a separate **production** project or branch (not the staging database). Vercel Production scope: `DATABASE_URL` = pooled connection string, `DATABASE_URL_UNPOOLED` = direct connection string. Apply migrations with the direct URL: `DATABASE_URL_UNPOOLED='<prod direct url>' npm run db:migrate:http` (use this, not `db:migrate`, whose websocket hangs). Migrations, in order: `0000_init`, `0001_worksheet_answers`, `0002_clients`, `0003_coach_growth`, `0004_couples`, `0005_profile_publish`, `0006_reassignment_log`. Check: `drizzle.__drizzle_migrations` has 7 rows. Note: `.env.local` also holds a `DATABASE_URL_POOLED` variable that the code doesn't read; it's harmless. | Abdullah | Not started (all 7 applied on staging) |
| 5 | **Webhook endpoint and secret** | Production instance → Webhooks → Add endpoint `https://portal.timaci.pro/api/webhooks/clerk`, events `user.created`, `user.updated`, `user.deleted`. Copy the endpoint's signing secret into Vercel Production: `CLERK_WEBHOOK_SIGNING_SECRET` = `whsec_…`. This keeps the `users` table in step with Clerk and links invited clients to their roster row. | Abdullah | Blocked (step 1) |
| 6 | **Vercel plan** | Vercel → Team settings → Billing. Hobby is for personal, non-commercial use, so a paid client portal needs **Pro**. Confirm which team owns the production project and who pays. | Anna (billing) · Abdullah (setup) | Not decided |
| 7 | **Remove review accounts** | The review accounts (test emails on the Clerk **development** instance, listed privately by Abdullah) and their rows in the staging database (`users`, `clients`, `worksheet_answers`, `coach_growth`, `reassignment_log`, `couples`, `couple_lessons_done`, `couple_reflections`, `couple_agreements`, `couple_checkins`). They don't exist in production, and no staging data is copied there. Remove them only when Anna or Abdullah asks. | Abdullah | In place, kept on request |
| 8 | **Domain** | **`portal.timaci.pro`** (chosen 2026-12-12). DNS for timaci.pro is at **Hostinger** (nameservers `*.dns-parking.com`); add records in Hostinger → Domains → timaci.pro → DNS / Nameservers. Vercel → Project → Domains → add `portal.timaci.pro`, then the CNAME Vercel shows; then the DNS records Clerk lists for the production instance (Frontend API, Account Portal, email/DKIM). | Anna (chosen) · Abdullah (DNS) | Chosen; DNS not added |
| 9 | **Merge staging into main** | The pull request `staging` → `main` is open; merge it after steps 1–6 are done and `npm run prelaunch` passes. Production deploys from `main`. | Anna | Needs approval (PR open, not merged) |

## Before the merge (open decisions that affect production content)

These don't block the infrastructure, but they decide what production shows:

- Pricing and payments: not built; Anna's decisions are open (`src/lib/pricing.ts` only bounds prices).
- Unapproved content stays labelled as draft: Couples curriculum (0 of 24), Grow Playbook and scripts,
  the 8 worksheets, handout wording (`docs/handout-wording-needed.md`).
- GoHighLevel sync is Phase 5 (`docs/ghl-integration-plan.md`); production starts without it.
