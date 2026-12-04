# Setup: Clerk (sign-in, roles) and Neon (database)

Without keys the portal runs in **demo mode**: no sign-in, and a sidebar switch picks
coach / client / admin. Adding the Clerk publishable key turns real sign-in on.

## 1. Keys

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard > Configure > API keys |
| `CLERK_SECRET_KEY` | Same page. Secret: never commit it |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Clerk dashboard > Webhooks > your endpoint (see step 2.4) |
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
2. **Invite-only**: Configure > Restrictions > Sign-up mode: **Restricted**. Coaches invite their
   clients from the Clients page (Clerk sends the email; the invite carries `role: client`).
   Coaches and admins are invited from the Clerk dashboard (Users > Invite) with the role set.
3. **Roles**: for each user, Users > (user) > Metadata > **Public**:
   ```json
   { "role": "coach" }
   ```
   Values: `coach`, `client`, `admin`. A user with no role is treated as a **client**.
4. **User sync webhook**: Webhooks > Add endpoint `https://<staging-domain>/api/webhooks/clerk`,
   events `user.created`, `user.updated`, `user.deleted`. Copy its signing secret into
   `CLERK_WEBHOOK_SIGNING_SECRET`. This keeps the `users` table in step with Clerk.

## 3. Database

```sh
npm run db:migrate    # applies drizzle/ migrations to Neon: users, worksheet_answers, clients
npm run db:generate   # after editing src/db/schema.ts, creates the next migration
npm run db:studio     # browse the database
```

## How access works

- `src/lib/access.ts` holds the route rules, used by both the proxy (server) and the in-app RoleGate (UI).
  - Client: Today, Curriculum (lesson handouts only), Client Toolkit.
  - Coach: everything except Admin.
  - Admin: everything.
- Signed-out visitors are redirected to `/sign-in`. A signed-in user opening a route their role can't access is redirected to `/method/today`.

## Roster (clients)

- A coach invites a client from **Clients**: this creates a `clients` row owned by that coach and
  sends a Clerk invitation. When the client signs up, the webhook (or their first visit to Today)
  links their account to the row.
- Coaches see and edit only their own clients. Admins see all, with the coach's name, and can
  reassign a client from the client's profile. Rules: `src/lib/clients-repo.ts`, tested in
  `tests/roster.test.ts` (`npm test`, runs on an in-memory Postgres).
- A coach opens a client's worksheet from the profile to read their answers (read-only).

## Known gaps (next steps)

- Lesson pages: with Clerk on, coach sections are rendered on the server only for
  coach/admin; clients receive the handout sections only. In demo mode everything is
  sent and the role switch only hides it.
- Worksheets: signed-in clients save their own answers to `worksheet_answers` (validated
  on the server). Coaches/admins use worksheets as a live handout that is not saved. Demo
  mode saves in the browser only.
- In demo mode, Clients and profiles show labelled sample data. In live mode the coach's Today
  sessions and stats are still sample data (bookings live in GoHighLevel); License is sample data.
