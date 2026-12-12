# Launch guide: staging → production

Click-by-click steps to put the portal live. The status of each item lives in
`docs/production-checklist.md`; this file is the how-to.

**Who:** Anna decides (domain, plan, first users) · Abdullah does the setup.
**Time:** about one working day after the domain is chosen, mostly waiting for DNS.

## Safety nets already in the code

- **The production build refuses to run without live settings.** On Vercel Production
  (`VERCEL_ENV=production`), `next.config.ts` stops the build if any of these are missing or
  are the test ones: live Clerk keys (`pk_live_…`, `sk_live_…`), the webhook secret (`whsec_…`),
  `DATABASE_URL`, `DATABASE_URL_UNPOOLED`. A merge to `main` before setup therefore fails
  the build and publishes nothing. It can never go live in demo mode (no sign-in) or with
  the staging test sign-in. The check is in `src/lib/prod-env.ts` and tested in `tests/prod-env.test.ts`.
  It needs Vercel's system variables on: Project → Settings → Environment Variables →
  "Automatically expose System Environment Variables" (on by default).
- **`npm run prelaunch`** checks the production settings, database, Clerk instance and,
  after the first deploy, the live site. It is read-only and prints no secrets.

## Steps

### 1. Domain: `portal.timaci.pro` (chosen)
DNS for timaci.pro is managed at **Hostinger** (nameservers `nebula/aurora.dns-parking.com`):
hPanel → Domains → timaci.pro → **DNS / Nameservers**. Steps 4 and 6 add records there.
The subdomain had no records when chosen, and timaci.pro has no CAA records, so certificates
from Vercel and Clerk are not restricted. Do not change the existing `timaci.pro` A records:
they serve the main website.

### 2. Vercel plan (Anna, billing)
Vercel → Team Settings → Billing → **Pro**. Hobby is for non-commercial use only.

### 3. Production database (Neon)
1. Neon console → **New Project** (recommended) named `timaci-portal-production`, in the
   same region as Vercel. Or use a new branch of the existing project; it must **not** be the
   staging database.
2. Dashboard → **Connect**: copy the **pooled** connection string (host contains `-pooler`)
   and the **direct** one (toggle "Connection pooling" off).
3. Apply the 7 migrations from this folder:
   ```
   DATABASE_URL_UNPOOLED='<direct url>' npm run db:migrate:http
   ```
   Expected: `Migrations applied. Recorded: 7`.

### 4. Clerk production instance
1. Clerk dashboard → the app → instance switcher (top) → **Create production instance**.
   Choose "Clone development instance settings" if offered. Even then, check every item below.
2. Enter `portal.timaci.pro`. Clerk → **Domains** lists DNS records (Frontend API,
   Account Portal, email/DKIM). Add them at the DNS provider and wait until each shows
   **Verified**.
3. **Configure → Restrictions → Sign-up mode: Restricted** (invite-only).
4. **Configure → User & authentication → Email**: sign-in with **email verification code**,
   the same as staging. No password, no social logins unless Anna asks.
5. **Configure → Sessions → Customize session token**:
   ```
   {"metadata": "{{user.public_metadata}}"}
   ```
   Without this, every user is treated as a client.
6. **API Keys**: copy `pk_live_…` and `sk_live_…`.

### 5. Clerk webhook
Clerk (production) → **Webhooks → Add endpoint**
- URL: `https://portal.timaci.pro/api/webhooks/clerk`
- Events: `user.created`, `user.updated`, `user.deleted`
- Copy the **Signing Secret** (`whsec_…`).

### 6. Vercel settings
1. Project → **Settings → Environment Variables**. Add each one with the **Production**
   box only; leave Preview with the staging values:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_…` |
   | `CLERK_SECRET_KEY` | `sk_live_…` |
   | `CLERK_WEBHOOK_SIGNING_SECRET` | `whsec_…` |
   | `DATABASE_URL` | pooled Neon URL |
   | `DATABASE_URL_UNPOOLED` | direct Neon URL |

2. Project → **Settings → Domains → Add** `portal.timaci.pro`, and add the CNAME record Vercel shows (name `portal`) in Hostinger. Copy the value from Vercel exactly.
3. Project → **Settings → Git**: Production Branch is `main`.

### 7. Run the pre-launch check
Put the same five production values in a file named `.env.production.local` in this folder.
It is git-ignored; never commit or share it. Then run:
```
npm run prelaunch -- .env.production.local
```
Every line must be PASS, apart from the three CHECK lines, which you confirm by hand in Clerk.
Delete the file when you're done.

### 8. First admin (Anna names them)
Clerk (production) → **Users → Invite** with public metadata `{"role":"admin"}`.
Coaches: the same, with `{"role":"coach"}`. Coaches invite their own clients from the
portal's Clients page. Re-run step 7: "No admin yet" turns into PASS.

### 9. Merge and deploy (needs Anna's approval)
1. GitHub → the open pull request **staging → main** → **Merge**.
2. Vercel builds `main`. If a setting is missing, the build fails with a list of what to fix,
   and nothing goes live.
3. After the deploy, run:
   ```
   npm run prelaunch -- .env.production.local https://portal.timaci.pro
   ```
   This confirms signed-out visitors go to sign-in and the webhook rejects unsigned calls.
4. Sign in as the admin with a real email and check: Today loads, Clients is empty,
   the admin can invite a coach.

### If something goes wrong after launch
- Vercel → **Deployments** → pick the last good deployment → **Promote to Production**
  (instant rollback). The database is not affected.
- The staging site and its test accounts keep working; production shares nothing with them.
