# Requests for Anna

1. **Vector logos (SVG or AI)** for: the Timaci mark (color and white), the timaci.academy
   lockup (color and white), the full timaci lockup, and the "Timaci Licensed" badge.
   The portal uses PNGs cut from raster logos for now (`public/brand/`).
   Also needed: an official **timaci.pro** logo file. Worksheets and the sidebar currently
   build it from the heart-8 mark plus "timaci.pro" set in Nunito (`src/components/ProLogo.tsx`).
2. **Client handout wording**: 63 coach-facing lines are hidden from clients: every
   lesson's Objective, the coach lead-ins ("Ask the client to complete the following:") and
   coach-evaluation prompts (Lesson 06's reflection). List and IDs: `docs/handout-wording-needed.md`.
   It also lists 18 lines still shown that read in the third person ("They should also realize..."),
   which may need client versions too.
3. **Pricing** (decisions needed). The Profile & Packages builder uses the *recommended*
   Level I–II ranges from "Timaci Packages & Pricing" (`src/lib/pricing.ts`):
   Strategy Session $150–200 · Clarity $1,195–1,495 · Foundation $2,800–3,600 ·
   Foundation + Launch $4,200–5,400 · Complete $6,800–8,500 · VIP $14,999–19,999 ·
   Couples Alignment $2,400–2,995 · Timaci Circle $149–199/mo. The $200–$1,000 dead zone
   and the $199/month cap are enforced. To decide:
   - Are these the final ranges? Should Level III / Founder (fixed higher prices) be in the builder?
   - Add the Matchmaking Introductions add-on ($3,500–4,500) and the Course ($97–197)?
   - When and how prices publish to timaci.pro and GoHighLevel. Nothing is published or charged today.
   - Payment plans (from $2,500) and taking payments: not built.
4. **Grow Your Practice content**: all 12 Playbook lessons, scripts, sample leads and growth
   actions are draft placeholders (marked "Draft content"). Final marketing teachings needed.
5. **Couples Program** (each lesson is labelled "Draft: content pending review"):
   - Approve or edit the 24 lessons in 6 modules (`src/lib/couples-data.ts`). Approved lesson
     numbers go in `REVIEWED_LESSONS`, which removes their draft label.
   - Lesson videos (~8 min each) are placeholders.
   - Privacy: each partner's reflections are visible only to that partner, and also not to
     the coach. Is that right, or should coaches see reflections a partner chooses to share?
   - Shared between partners: lessons completed together, Our Timaci Agreement (each
     partner's Top 5 and DRiT, Rencya status) and Monthly Check-In ratings. Confirm.
   - The couples course on Teachable ($99–197) vs. this portal program: which one couples use.
