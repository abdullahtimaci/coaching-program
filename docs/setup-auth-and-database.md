# Setup: Clerk (sign-in, roles) and Neon (database)

Without keys the portal runs in **demo mode**: no sign-in, and a sidebar switch picks
coach / client / admin. Adding the Clerk publishable key turns real sign-in on.

## 1. Keys

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard > Configure > API keys |
| `CLERK_SECRET_KEY` | Same page. Secret: never commit it |
| `DATABASE_URL` | Neon console > your project > Connect > **pooled** connection string |
| `DATABASE_URL_UNPOOLED` | Same dialog, **direct** (unpooled) connection string, for migrations |

Set the same variables in the hosting provider for staging and production.
Use Clerk **development** keys (`pk_test_`, `sk_test_`) for staging.

## 2. Clerk dashboard (one-time)

1. **Session token**: Configure > Sessions > Customize session token, set:
   ```json
   { "metadata": "{{user.public_metadata}}" }
   ```
   The proxy (`src/proxy.ts`) reads the role from this claim. Without it every user is treated as a client.
2. **Invite-only**: Configure > Restrictions > Sign-up mode: **Restricted** (coaches and clients are invited, not self-registered).
3. **Roles**: for each user, Users > (user) > Metadata > **Public**:
   ```json
   { "role": "coach" }
   ```
   Values: `coach`, `client`, `admin`. A user with no role is treated as a **client**.

## 3. Database

```sh
npm run db:migrate    # applies drizzle/0000_init.sql (users table) to Neon
npm run db:generate   # after editing src/db/schema.ts, creates the next migration
npm run db:studio     # browse the database
```

## How access works

- `src/lib/access.ts` holds the route rules, used by both the proxy (server) and the in-app RoleGate (UI).
  - Client: Today, Curriculum (lesson handouts only), Client Toolkit.
  - Coach: everything except Admin.
  - Admin: everything.
- Signed-out visitors are redirected to `/sign-in`. A signed-in user opening a route their role can't access is redirected to `/method/today`.

## Known gaps (next steps)

- Lesson pages are prerendered once for everyone, so the coach sections are in the page
  data a client downloads (hidden in the UI, not secured). Once real keys are in, the lesson
  page should render the coach sections on the server only for coach/admin.
- Clerk users are not yet synced to the `users` table (needs a Clerk webhook).
- Today, Clients and License still show sample data, including the greeting name.
