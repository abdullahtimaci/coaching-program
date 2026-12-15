# GoHighLevel integration plan (Phase 5): planning only

Source: `design-reference/Timaci GoHighLevel Integration Spec.html` (v1.0, Dec 3, 2026, "Draft
for build"; section numbers below refer to it) and `design-reference/README.md`. No code yet.

Items marked **NOT IN SPEC** are things the portal needs that the spec does not define. They need
an answer from Timaci or the automation specialist before building.

## 1. What changes from the spec's assumptions

The spec was written for a portal on **WordPress** (section 02 lists "Coach portal (Method + Grow
Your Practice)" under timaci.pro WordPress, and 11.2 grants access through WordPress user roles).
This portal is a separate **Next.js app with Clerk sign-in and its own Postgres database**. So:

- Access events the spec sends to WordPress (11.2) must also reach the portal. **NOT IN SPEC**:
  a portal endpoint, its payload, and its signature.
- WordPress roles map to the portal's Clerk `role` metadata. **NOT IN SPEC**: the mapping. Proposed:
  `timaci_trainee` → `coach` (Method only), `timaci_pro` → `coach`, `grow_access` → new flag (below).
- The spec's Grow gate (`grow_access`, `marketing_track`) has **no equivalent in the portal
  today**: every coach sees Grow Your Practice. **NOT IN SPEC** how the portal should gate it.

Unchanged rules the portal already follows (section 12, README):

- Worksheet answers are **never** sent to GHL. Only completion status (`worksheets_complete`).
- Couples: each partner is a separate contact linked by `partner_email`; private reflections,
  agreements and check-ins stay in the portal database.
- GHL is the system of record for leads, bookings, payments and license status.

## 2. Pipelines the portal needs

| Pipeline (exact name) | Account | Portal use | Direction |
|---|---|---|---|
| `P1 · Client Enrollment` | Coach sub-account | **Leads** board (`/grow/leads`) | Read (11.4). Write: **NOT IN SPEC** (11.4 says "reads P1 opportunities (or links out to GHL's pipeline view)"; the portal board allows moving cards) |
| `P2 · Active Clients: Method Progress` | Coach sub-account | **Clients** list and profile, coach **Today** | Read (11.4). Stage moves are done by GHL (W05) when `current_lesson` changes |
| `P3 · Pro Applications & Licensing` | HQ | **License** page (status), access on licence lapse | Read, or receive via webhook (11.2). **NOT IN SPEC** for the portal |
| `P4 · Course Buyers` | HQ | Not used by the portal | — |

Exact stage names:

- **P1:** New Inquiry → Contacted → Strategy Session Booked → Session Completed → Recommendation Sent → Enrolled; side stages No-show, Nurture, Lost (reason required). Lost reasons: Price · Timing · Chose another coach · Not a fit · No response.
- **P2:** Clarity · L1–3 → Foundation · L4–8 → Launch · L9–12 → Decide & Commit · L13–15 → Build & Sustain · L16–20 → Graduated → Circle Member.
- **P3:** Applied → Screening Call → Accepted → Training Paid → In Training → Licensing Review → Licensed · Directory Live; side stages Declined, Renewal Due, Lapsed.

Gaps:

- The portal Leads board has 4 columns: `new` "New inquiry", `booked` "Strategy Session booked", `proposal` "Recommendation sent", `enrolled` "Enrolled" (`src/lib/grow-data.ts`). P1 has 6 main + 3 side stages. **NOT IN SPEC**: how Contacted, Session Completed, No-show, Nurture and Lost appear in the portal. Proposed: show all P1 stages, or group them; decision needed.
- Couples: "Couples clients use the same pipeline with the tag `client-couple`, and their stages follow the couples modules" (04). **NOT IN SPEC**: the couples stage names, and the lesson-to-stage map for 24 couples lessons (W05 only maps 1–20).

## 3. Custom fields the portal needs

Field keys are exact (`snake_case`, section 03 naming). GHL's API addresses custom fields by
per-location field ID, so the portal must look up IDs by key in each location (**NOT IN SPEC**).

### Coach sub-account: client contacts (05)

| Field key | Type / options (exact) | Portal maps to | Direction |
|---|---|---|---|
| `current_lesson` | Number, 1–20 (singles) · 1–24 (couples) | `clients.current_lesson` | Portal writes ("Lesson Update", 11.4, triggers W05); reads for Clients list |
| `worksheets_complete` | Checkbox (multi): DRiT · Gifts · Top 5 · Qualities · Time Frame · Kiskii · Rencya · Ready/Believer | `worksheet_answers.status = 'done'` for tool `drit`, `gifts`, `top5`, `qualities`, `timeframe`, `kiskii`, `rencya`, `believer` | Portal writes status only. The portal's `active` (in progress) state is not sent; **NOT IN SPEC** |
| `relationship_stage` | Dropdown: Single · Dating · In a relationship / Couple | `clients.stage` (`Single`, `Dating`, `Couple`) | Read/write; `Couple` ↔ "In a relationship / Couple" |
| `timaci_identity` | Dropdown: Timaci Ready · Timaci Believer | `clients.identity` (`Ready`, `Believer`) | Read/write |
| `package_enrolled` | Dropdown: Strategy Session · Clarity · Foundation · Foundation + Launch · Complete · VIP Matchmaking · Couples Alignment · Circle | Client profile (package) | Read |
| `package_interest` | Same options | Leads board card (package, value) | Read |
| `lead_source` | Dropdown: Timaci Directory · Instagram · Referral Partner · Workshop · Teachable Course · Website · Other | Leads board "source" (sample data uses "Directory", "Instagram") | Read |
| `inquiry_message` | Large text | Leads board card note | Read |
| `partner_name` / `partner_email` | Text / Email (couples only) | `couples` table (links two partner contacts) | Read; **NOT IN SPEC** how a couple is created in the portal from GHL |
| `payment_plan` | Dropdown: Paid in full · 3 payments · 4 payments | Not shown today | Optional read |
| `circle_status` | Dropdown: Invited · Active · Paused · Cancelled | Not shown today | Optional read |

Not used by the portal: `referral_partner`, `session_credit_amount`, `session_credit_expiry`,
`testimonial_consent`.

**NOT IN SPEC:** a field that links a GHL contact to the portal account. Proposed: store the GHL
contact ID in a new `clients.ghl_contact_id` column (portal side), and match on email for the first link.

### HQ: professional contacts (05)

| Field key | Type / options (exact) | Portal use |
|---|---|---|
| `license_level` | Dropdown: Level I Licensed Coach · Level II Licensed Matchmaker · Level III Master / Lead Pro | License page level |
| `license_number` | Text, `TL-YYYY-####` | License page |
| `license_issue_date` / `license_renewal_date` | Date (renewal = issue + 1 year) | License page |
| `ghl_location_id` | Text (set by H03) | Which coach sub-account the portal reads for this coach |
| `marketing_track` | Dropdown: Included · Add-on purchased · Not purchased | Grow Your Practice access (see 1) |
| `training_path` | Dropdown: Experienced Pro · Career Starter · Educator · Directory-only · Lead Pro interest | Not shown; affects `marketing_track` (H02) |
| `directory_slug` / `directory_url` | Text / URL | Profile & Packages "view on timaci.pro" |

Gaps:

- **Level names differ:** the spec's `license_level` says "Level I Licensed Coach", "Level III
  Master / Lead Pro"; the License page says "Timaci Certified Coach", "Timaci Master Trainer"
  (Level II matches: "Licensed Matchmaker"). Needs one set of names before mapping.
- **NOT IN SPEC:** where the portal stores `ghl_location_id` per coach. Proposed: a `users` column
  or Clerk private metadata, set by the H03 webhook.
- **NOT IN SPEC:** the License page's certification progress ("7/10 client cases", observed sessions,
  assessment). The spec has no fields for these.

### Custom values (per coach, 05)

The portal's **Profile & Packages** would write prices (11.4: "writes prices to WP and GHL custom
values / products"). Exact keys: `price_strategy`, `price_clarity`, `price_foundation`,
`price_launch`, `price_complete`, `price_vip`, `price_couples`. Also `coach_directory_url`,
`strategy_session_booking_link`.

- **NOT IN SPEC:** a custom value for the Circle price (the portal has `circle`, $149–$199/month).
- The spec lists an "Introductions Add-on" product and Master/Founder ranges that the portal's
  `src/lib/pricing.ts` doesn't have.
- **Blocked:** pricing and payments wait on Anna's decisions (CLAUDE.md). Price writes are not built.

## 4. Tags the portal needs (06)

Rule from the spec: tags trigger workflows and filter lists; fields hold data. The portal
**reads** these tags; it should not set tags except where noted.

| Tag (exact) | Account | Portal use |
|---|---|---|
| `client-couple` | Coach | Show the client in the Couples Program; couples branch |
| `client-single`, `client-dating` | Coach | Client type on the Clients list |
| `enrolled` | Coach | Client appears on the Clients list |
| `graduated` | Coach | Client profile status |
| `circle-active` | Coach | Client profile status |
| `do-not-contact` | Coach | Hide outreach actions on the Leads board |
| `strategy-booked`, `strategy-noshow`, `recommendation-sent`, `nurture` | Coach | Leads board status (also in P1 stages) |
| `licensed` | HQ | Coach has portal access |
| `license-lapsed` | HQ | Remove access within 24 h (section 12) |
| `lead-pro` | HQ | Level III / Master Trainer |

**NOT IN SPEC:** a tag or field to mark that a client has a portal account (invited / joined).

## 5. Webhook events

### Into the portal (from GHL HQ)

The spec defines these events for WordPress (11.2). The portal needs the same four:

| Event (spec name) | Payload (exact, from 11.2) | Portal action |
|---|---|---|
| H02 Training Paid | email, name, training_path, marketing_track | Send a Clerk invitation with `role: coach` (Method only unless `marketing_track` = Included) |
| H03 Licensed | email, license_level, license_number, ghl_location_id, embeds | Store license fields and `ghl_location_id`; License page shows real data |
| Marketing add-on purchased | email | Turn on Grow Your Practice for that coach |
| H04 Lapsed | email | Remove coach access within 24 h (sign the user out, block portal routes) |

Security per 11.2: "a shared secret header (e.g. `X-Timaci-Signature`) and log every call."
**NOT IN SPEC:** the portal endpoint path (proposed `/api/webhooks/ghl`), the signature algorithm
(proposed HMAC-SHA256 of the raw body), event-name field, retries, and a renewal event (H04
"Renewal paid → update dates" sends no webhook).

### Out of the portal (to GHL)

| Action in the portal | GHL call | Spec |
|---|---|---|
| Lesson Update (coach sets the client's lesson) | Update contact `current_lesson`, `worksheets_complete` | 11.4; triggers W05 (F4 or field change) |
| Client finishes a worksheet | Update contact `worksheets_complete` | 11.4, 12 (status only) |
| Profile & Packages publish | Custom values `price_*`, products | 11.4; **blocked** on pricing |

**NOT IN SPEC:** the exact API endpoint for updating a contact's custom fields. The spec names only
`POST /contacts/upsert` and `POST /opportunities/` (11.1, for directory inquiries), and the scopes
`contacts.write`, `opportunities.write`. The portal also needs **read** scopes for contacts,
opportunities and calendar events (Clients list, Leads board, next appointment on Today).

### Reading from GHL (11.4)

- Clients list: contacts in P2 with `current_lesson`, package and **next appointment**.
  **NOT IN SPEC:** which calendar(s) to read (the snapshot has Strategy Session, Coaching Session,
  Couples Session, Workshop; 08) and whether to poll or subscribe to GHL webhooks.
- Leads board: P1 opportunities.
- **NOT IN SPEC:** GHL → portal events for contact/opportunity/appointment changes (GHL's own
  webhook events, if used, need to be chosen and confirmed against GHL's API docs).

## 6. Other gaps the portal raises

- **Client invitations:** the portal's coach invites a client by email (Clerk). The spec creates
  clients in GHL at enrollment (W04: "Welcome email: … portal/worksheet access"). **NOT IN SPEC:**
  whether W04 should trigger the portal invite, or the coach keeps inviting from the portal.
- **Reassignment:** admins can reassign a client to another coach in the portal. In GHL that means
  moving a contact between coach sub-accounts. **NOT IN SPEC.**
- **Auth model:** the spec suggests "a GHL Private Integration token / OAuth app at agency level".
  The portal needs one credential that can read every coach location. Agency plan and
  per-coach sub-accounts are open questions 1 and 2 in the spec.

## 7. Dependencies before Phase 5 code

1. Spec open questions 1 (agency plan) and 2 (one sub-account per coach): these decide the
   whole read model.
2. The spec's own rollout puts "Portal ↔ GHL sync (11.4)" in its **phase 3 · Unify · later**, after
   the HQ sub-account, snapshot v1 (P1, P2, fields) and the 11.2 license webhooks exist.
3. An API credential (Private Integration token or OAuth app) and a test location with sample data.
4. Answers to the **NOT IN SPEC** items above, and one set of license level names.
5. Pricing decisions (for Profile & Packages writes).
