# Handoff: Timaci Platform: Coach Portal, Grow Your Practice, Couples Program & Program Ebook

## Overview
Timaci ("Love, Structured.") is a licensed relationship coaching & matchmaking network built on the patented, 8-stage **Timaci Method™** (creator: Anna Goodwin, Tanoia LLC). This bundle contains the redesigned, connected product surfaces:

| # | Surface | File | Audience |
|---|---|---|---|
| 1 | **Coach Portal: The Timaci Method** (Today, Curriculum of 20 lessons, Lesson view, Clients, Client profile, Client Toolkit of 8 interactive worksheets, License) | `Timaci Academy Portal.html` | Licensed coaches / matchmakers |
| 2 | **Coach Portal: Grow Your Practice** (marketing track: Growth Home, Playbook of 12 lessons, Lesson view, Leads kanban, Script Library, Profile & Packages builder) | `Timaci Pro Portal - Grow Your Practice.html` | Licensed coaches |
| 3 | **Couples Program** (client-facing course: Program home of 24 lessons / 6 modules, Lesson view, "Our Timaci Agreement", Monthly Kiskii Check-In) | `Timaci Couples Program.html` | Couples (end clients) |
| 4 | **Program Ebook** (paginated professional guide, US Letter, 13 chapters) | `Timaci Program Ebook.html` | Prospective professionals |
| 5 | Brand Foundation (palette, type, logo usage) | `Timaci Brand Foundation.html` | Reference |
| 6 | Packages & Pricing recommendation | `Timaci Packages & Pricing.html` | Business reference |
| 7 | GoHighLevel Integration Spec (pipelines, fields, tags, workflows, webhooks) | `Timaci GoHighLevel Integration Spec.html` | Developer + automation specialist |

Surfaces 1 and 2 are **one portal** (timaci.pro) with a shared sidebar: two separate tracks, "The Timaci Method" and "Grow Your Practice", plus "Account". They are split into two HTML files only for prototyping.

## About the Design Files
The files in this bundle are **design references created in HTML**: prototypes showing the intended look and behavior, **not production code to copy directly**. They use React 18 + in-browser Babel, `window`-global data files and `localStorage` purely for prototyping convenience.

The task is to **recreate these designs in the target codebase's environment** using its established patterns. If no environment exists yet, recommended stack: **Next.js (React) + TypeScript**, a component library or CSS modules/Tailwind configured with the tokens below, auth (coach vs. client roles), and a Postgres-backed API. The marketing site (timaci.pro) currently runs on **WordPress**; the business engine is **GoHighLevel (GHL)**; self-guided courses are on **Teachable**. See the Integration Spec for the system boundaries.

## Fidelity
**High-fidelity** for surfaces 1–4: final colors, typography, spacing, copy structure and interactions. Recreate pixel-accurately.
**Content caveats:**
- Grow Your Practice lesson content & scripts (`portal/marketing-data.js`) are **draft placeholders** (flagged in-UI with a dashed "Draft content" note). Timaci will supply final marketing teachings.
- Couples curriculum (`couples/couples-data.js`) is a **proposed** draft for client review.
- Client names, stats, leads and license numbers are **sample data**.
- Method lesson content (`portal/lessons-data.js`, `data/lessons.json`) is **real**, parsed from Timaci's "Lesson Plans 1–20" documents.

---

## Design Tokens

### Colors
| Token | Hex | Use |
|---|---|---|
| `--orange` | `#FF6B12` | Primary accent, CTAs (`.btn-p`), eyebrows, numbers, active icons |
| `--tangerine` | `#FF8A2B` | Accent on black backgrounds |
| `--magenta` | `#D6246E` | Gradient midpoint; "Differ" status |
| `--violet` | `#8E1F8C` | Gradient end; motif rule end |
| `--plum` | `#5A0E55` | Brand text color for emphasis (headings in cards, principle text). **Do not use as a large background**: client direction is *black & white, minimal purple* |
| `--black` | `#0E0B0D` | Sidebar, headers, secondary buttons, selected states, dark callouts |
| `--ink` | `#24101F` | Body text (portal) · `#1F1A1D` (ebook) |
| `--white` | `#FFFFFF` | All page backgrounds (client requirement) |
| `--soft` | `#FAF7F9` (portal) / `#F7F5F6` (ebook) | Subtle fills, table headers, inputs |
| `--line` | `#EEE6EC` (portal) / `#E7E2E5` (ebook) | Borders/dividers |
| `--muted` | `#7A6875` (portal) / `#6F666B` (ebook) | Secondary text |
| Warm tint | `#FFEBDD` text `#C2480A` / `#B4450C` | Orange pill / chip |
| Warm note | `#FFF4EC` / `#FFF8F2`, border `#E8C9B4`, text `#7A3A0F` | Tips, "draft" notes |
| `--grad` | `linear-gradient(120deg, #FF6B12 0%, #D6246E 55%, #8E1F8C 100%)` | **Accent only**: 3–4px top bars on white cards, progress fills, gradient text on key headline words, ring strokes |

### Typography
| Role | Family | Weight | Size / line-height / tracking |
|---|---|---|---|
| Display XL (`.h-xl`) | Nunito | 900 | `clamp(38px, 4.4vw, 60px)` / 1.0 / -0.025em |
| Display L (`.h-l`) | Nunito | 900 | 38px / 1.05 / -0.02em |
| Display M (`.h-m`) | Nunito | 800 | 24px / 1.15 / -0.01em |
| Display S (`.h-s`) | Nunito | 800 | 17px |
| Eyebrow (`.eb`) | Nunito | 800 | 11.5px, uppercase, +0.26em |
| Body | DM Sans | 400/500/600 | 15px / 1.55 (portal); lesson body 16px / 1.65 |
| Lede | DM Sans | 400 | 17px, `--muted`, max-width 560px |
| Mono (numbers, meta) | DM Mono | 400/500 | 11–13px |
| Big lesson number | Nunito | 900 | 160px / 0.78 / -0.05em, gradient text (`#FF8A2B → #D6246E`) |
Fonts: Google Fonts `Nunito:700,800,900`, `DM Sans:opsz,400–600`, `DM Mono:400,500`.

### Radius / spacing / shadow
- Radius: pills `99px`; buttons `99px`; cards `20px`; small cards `14–18px`; inputs `10–12px`; chips `99px`; checkboxes `6px`.
- Page padding: `40px 44px 80px`; max content width ~1320px. Card padding `26px`. Grid gaps `16–28px`.
- Shadows: hover lift `0 18px 40px -22px rgba(90,14,85,.45)`; primary button `0 8px 20px -10px rgba(255,107,18,.8)`; drawer/preview `0 30px 60px -40px rgba(14,11,13,.35)`.
- Hover: cards `translateY(-2px)` + shadow, 150ms ease. Buttons `translateY(-1px)`.

### Signature motifs
- **Motif rule** (`.motif`): `LOVE, STRUCTURED.` in Nunito 700, 11px, +0.32em, orange; flanked by 1.5px lines, left orange, right violet.
- **Gradient top bar**: 4px `--grad` strip across the top of white feature cards (`.card-plum`, `.principle`, `.lic`, `.pv`).
- **Watermark mark**: `assets/mark.png` / `mark-white.png` at 4–8% opacity, oversized, bleeding off a card corner.
- **The mark's meaning** (show on Today screen): a number 8 made of two hearts coming together = balance · prosperity · karma · union. The Method has 8 steps for this reason.

---

## Screens / Views

### Shared shell (portal: surfaces 1 & 2)
- **Layout**: CSS grid `264px | 1fr`, full viewport height; main column scrolls (`.main`, `overflow-y:auto`).
- **Sidebar** (`.sb`): background `#0E0B0D`, padding `26px 18px 18px`. Brand row: white mark 40px + "timaci**.pro**" (Nunito 800 21px; ".pro" `#FF8A2B`) + tagline 9px +0.3em at 50% white. Nav groups with labels (9.5px, +0.24em, 38% white): **The Timaci Method** (Today, Curriculum, Clients, Client Toolkit) · **Grow Your Practice** (Growth Home, Playbook, Leads, Script Library, Profile & Packages) · **Account** (License). Items: 8px 12px padding, 14px, 66% white; hover 6% white bg; **active = white bg, ink text, orange icon**. Footer: license card (Level II · Matchmaker, progress bar gradient, "Renewal in 214 days") + user row.
- **Top bar** (`.tb`): sticky, `rgba(255,255,255,.92)` + `backdrop-filter: blur(10px)`, bottom border. Left: breadcrumbs separated by "/". Right: search pill (min-width 300px, ⌘K kbd) + contextual action button.
- Icons: simple 24-grid stroke icons (1.8 stroke): home, book, users, tool, award, trend, funnel, chat, id, search, arrow, back, check, play, cal, plus, close, lock, copy. Replace with the codebase's icon set (e.g. Lucide equivalents).

### 1. Coach Portal: The Timaci Method
**Today** (`TodayScreen`): hero (eyebrow date, "Good morning, Anna." + gradient line "Four sessions today.", lede) with a 3-stat strip on the right (bordered, divided). Two-column grid `1.35fr 1fr`: **Sessions** list (time in mono plum · avatar · name + "Lesson NN · Title" · stage pill · arrow) and **Up next** feature card (white with gradient top bar, faint mark watermark, lesson number, title, principle quote, black "Open lesson plan" button). Then **The mark · The Method**: 300px square soft panel with color mark and the 4 words Balance / Union / Karma / Prosperity around it + copy "Two hearts. One 8." Below: an 8-column grid of step tiles (gradient number, title, client-count badge).

**Curriculum**: hero two-column (title "Twenty lessons. One structure." + lede). Segmented filter (All / I Foundation / II Launch / III Decide & Commit / IV Build & Sustain). Per phase: black 52px rounded square with roman numeral + name/sub; card grid `repeat(auto-fill, minmax(270px,1fr))`. Lesson card: orange 34px number, title (19px/800), subtitle, dashed footer showing the first From → To (struck-through muted "from", plum "to"). Phases: I = L1–8, II = L9–12, III = L13–15, IV = L16–20. L9 has a "Bonus" pill.

**Lesson** (`LessonScreen`): white hero with faint watermark; back link; big gradient number + eyebrow/phase + title + subtitle; full-width soft band with **From → To** (orange 46px circle arrow). Body grid `250px | 1fr`: sticky TOC (numbered anchors, smooth scroll offset −90px) + linked worksheet card + prev/next pills. Article sections in the 9-part coach format: Objective (first paragraph 21px plum display) · Key Teaching · Coach Instruction (numbered list: 28px orange-tint circles; sub-lines muted; quoted lines become gradient-left-bar blockquotes) · Client Exercise · Coach Rules · Client Realization · Real-Life Application · Client Commitment · What This Lesson Fixes (2-column bordered bullets) · Transformation list · **Timaci Principle** card (white, gradient top bar, plum 28px statement, motif rule). **Toggle (top bar)**: "Coach view" (all sections) vs "Client handout" (objective, exercise, realization, commitment only).

**Clients** table: columns `2fr 1fr 2fr 1.6fr 1.3fr 1fr` (Client · Stage pill · Current lesson · progress bar n/20 · Timaci Ready/Believer · Next session). Filter: All/Single/Dating/Couple.

**Client profile**: hero (96px black avatar, eyebrow, name, note, 96px progress ring "n of 20"). Grid `1.5fr 1fr`: **The Timaci Profile** (Top 5 Needs list: #1 Home Chemistry & #2 Daily Respect in Treatment marked "fixed", plus 3 chosen; DRiT chips; Natural Gifts chips (orange tint); Time Frame 3-col grid) · Current lesson card · Worksheet status list (black check dot = done, orange ring = in progress, empty = not started).

**Client Toolkit**: 4-col card grid of 8 worksheets (Exercise NN / Lesson NN, name 28px/900 plum, subtitle, rule footer in orange). **Worksheet** pages:
- DRiT (choose 5–7 of 34) · Natural Gifts (Top 10) · Relationship Qualities (unlimited): 3-col selectable checkbox tiles (selected: plum border, `#FBF5FA` bg, orange box with check). Counter ring (120px) shows n of min–max; selection capped at `max`. Summary panel lists selections in order. Clear button.
- Top 5: 2 fixed rows + 3 inline inputs (20px display font), "ask your partner" note.
- Time Frame: 6 rows (BF/GF, Exclusivity, Engagement, Marriage, Children, Retirement) each with an input + segmented "Non-negotiable / Open".
- Kiskii: 5 step rows (Permission, Relationship direction, Timeframe, Core values, Phone connection), each toggled done.
- Rencya: 7 key cards (Sex, Children, Money, Schedule, Lifestyle, Other People, End Agreements) with textareas; last spans full width.
- Ready / Believer: two choice cards; selected = orange border + `0 0 0 3px #FFE3D0` ring.
- Header shows the `academy-full.png` logo, "Print handout" button (print CSS hides chrome).

**License**: two-column panel (white, gradient top bar): "Timaci Licensed." headline, copy, license no./issued/level row; right: Licensed badge image on white. Certification path: 3 cards (I Certified Coach = achieved, soft bg; II Licensed Matchmaker = active, orange border/ring + progress 7/10 cases; III Master Trainer = locked, 60% opacity).

### 2. Grow Your Practice
- **Growth Home**: hero "Fill your practice with structure." + stats (new inquiries, open pipeline $, enrolled $). Weekly growth actions checklist (checked: line-through, black box). Continue-Playbook feature card. Enrollment path: 4 funnel tiles (last tile black) with conversion % chips between; "Where clients come from" bars.
- **Playbook**: 12 lessons in 5 modules (M1 Position, M2 Offer, M3 Attract, M4 Convert, M5 Retain & Grow); module badge is **orange**; cards show "Goal" metric. Note: "Completion badge, not a license requirement."
- **Lesson**: same template as Method lesson; sections Objective · Key Teaching · Step by Step · **Say It Like This** (script blockquote + Copy button) · **Your Assignment** (black-bordered box with success measure) · Growth Principle card.
- **Leads**: 4-column kanban (`repeat(4, minmax(0,1fr))`): New inquiry → Strategy Session booked → Recommendation sent → Enrolled. HTML5 drag-and-drop between columns; column sums in mono. Card: name, age, source (orange), note, package pill + value. Click opens a right **drawer** (440px, slide-in 200ms) with stage, interest, note, **suggested next step** per stage, "Move to next stage" button, and on Enrolled "Open in Method Clients". "Reset demo" restores seed data.
- **Script Library**: category filter (Lead reply, Strategy Session, Objections, Content, Partners); 2-col cards; `[Placeholders]` highlighted in orange-tint `<mark>`; Copy to clipboard ("Copied" for 1.4s).
- **Profile & Packages**: form (headline, who you serve, story) + package rows (checkbox to offer, range slider **locked to the license price range**, live value). Sticky **live preview** of the timaci.pro profile card (gradient top bar, photo placeholder, headline, niche, clamped story, package list with the first package in black, orange "Book a Strategy Session"). Completion ring.

### 3. Couples Program (client-facing)
- **Header**: sticky black bar: white mark + "timaci / COUPLES PROGRAM"; tabs Program / Our Agreement / Monthly Check-In (active = white pill); partner avatars "Priya & Owen" (nowrap). 4px gradient strip below.
- **Home**: hero "Two hearts. One structure." + CTA (Start/Continue Lesson NN) + meta; right: soft mark panel and progress (n of 24). Draft note. 2-col module cards (6 modules with colors stepping orange → plum: `#FF6B12, #F0491F, #D6246E, #B42078, #8E1F8C, #5A0E55`); lesson rows show done check (black), title/subtitle, tool name (mono orange).
- **Lesson**: big colored number, title; video placeholder (16:7, striped, black play button); grid `1fr 280px`: "What you'll do" · **Reflect separately** (two textareas, one per partner; partner A orange top border, partner B black) · **Together, at your Timaci Date** (black-bordered box) · "The shift" principle card. Sidebar: lesson tool card, "Mark complete, together" toggle, prev/next.
- **Our Timaci Agreement**: stats (shared Top-5 count, Rencya keys aligned n/7). Tabs:
  - **Top 5 Needs**: 3-col (`1fr 200px 1fr`): partner A list + quality chips (max 3), black center "Shared" column (Home Chemistry, Daily Respect + overlap), partner B. Shared items highlighted `#FFF1E6`.
  - **Daily Respect**: table with a column per partner (orange checkbox for A, black for B, max 7 each); rows chosen by both tinted `#FFF8F2` with a "both" pill.
  - **Rencya · 7 Keys**: 2-col cards, each with segmented Aligned / Discussing / Differ; left border black / orange / magenta respectively (Differ gets `#FFF7FA` bg). Tip about the "Rencya Date".
- **Monthly Check-In**: 5 questions, each partner rates 1–5 (selected = black).

### 4. Program Ebook (paginated, Paged.js)
US Letter, margins `0.85in 0.8in 0.9in`. Running header: "TIMACI · PROFESSIONAL GUIDE" left, chapter title right (`string-set`), page number bottom center (DM Mono). **Cover & closing**: full-bleed black, white mark, gradient title word, motif rule. Chapter opener: 64pt number (black; orange for 00, 08, 13), eyebrow, 30pt title, 3pt gradient underline segment. Tables: black header rows. Callouts: soft (`.call`, gradient top bar) and dark (`.dark`, faint watermark). Chapters: 00 How to Use · 01–04 Philosophy & Method · 05 Academy & tuition ($1,200 / $2,500 recommended / $6,000) · 06 Timaci.Pro · 07 Marketing engine · **08 Personal Brand (new)**: lane, story, voice, colors, look, co-brand · 09 Start With $0 · 10 Setup & Money (50% → 50–70% → 100% ladder) · **11 Who This Program Is For (new)** · 12 Meet the Team (Anna & Megan photos, 215pt tall cover-cropped) · 13 Take the First Step. For production, render to PDF (print pipeline) or rebuild in InDesign/Typst with the same tokens.

---

## Interactions & Behavior
- Routing (prototype): `localStorage` keys `timaci-route`, `timaci-grow-route`, `cp-route`. Production: real URLs, e.g. `/method/today`, `/method/curriculum/:n`, `/method/clients/:id`, `/method/toolkit/:tool`, `/grow/playbook/:n`, `/grow/leads`, `/couples/lesson/:n`, `/couples/agreement`.
- Cross-track sidebar links navigate between the Method and Grow surfaces (same app in production).
- Transitions: 150ms ease on hover/border/transform; drawer 200ms ease-out slide + fade.
- Selection limits: DRiT max 7 (min 5), Gifts 10, Top 5 chosen 3, Couples Top 5 max 3 per partner, Couples DRiT max 7 per partner. Extra clicks beyond the max are ignored. Consider a toast in production.
- Package price sliders are clamped to license ranges (see Pricing).
- Print: worksheets & ebook have print styles (sidebar/topbar hidden).
- Responsive: the portal is designed desktop-first at ≥1280px; the Couples program collapses to 1 column under 900px. Coaches use desktop; clients need mobile. Build the couples app mobile-first.
- Empty states: profile sections show "Not started"; Top 5 rows show "Choose below".

## State Management (production)
- **Coach**: profile, license (level, number, renewal), price settings (bounded by level), clients, leads (stage, value, source, notes), growth-action completion, playbook progress.
- **Client (single)**: current lesson (1–20), worksheet answers per tool, identity (Ready/Believer), stage.
- **Couple**: two linked client accounts; per-partner private reflections per lesson (**never visible to the other partner**); shared agreement (Top 5 per partner, DRiT per partner, Rencya status per key), check-in ratings per month, lessons completed together.
- **Content**: lessons (Method 20, Grow 12, Couples 24), tools (8), scripts. Store in a CMS or DB.
- **Sync with GoHighLevel**: see `Timaci GoHighLevel Integration Spec.html`. Key rules: GHL is the system of record for leads/bookings/payments; **worksheet answers (esp. Rencya: sex, money, children) must NOT be stored in GHL**, only completion status; license status flows GHL → WordPress (publish/unpublish directory profile).

## Business rules to enforce
- **Pricing dead zone**: no product priced between **$200 and $1,000**. Subscriptions ≤ $199/mo.
- Licensed price ranges: Strategy Session $150–$200 · Clarity $1,195–$1,495 · Foundation $2,800–$3,600 · Foundation + Launch $4,200–$5,400 · Complete $6,800–$8,500 · VIP $14,999–$19,999 · Couples Alignment $2,400–$2,995 · Circle $149–$199/mo. Master/Founder tier prices are on the Pricing page.
- Strategy Session fee is credited toward any package within 7 days.
- Training tuition (from ebook): Professional Certification $1,200 · Career Launch $2,500 (payment plans) · Premium Launch $6,000.

## Assets
| File | Description |
|---|---|
| `assets/mark.png` | Timaci heart-8 mark, color, transparent (extracted from the supplied logo) |
| `assets/mark-white.png` | Same mark, solid white, transparent, for black backgrounds |
| `assets/academy-full.png` / `academy-white.png` | Full timaci.academy lockup, color / white, transparent |
| `assets/logo-full.png` | Full timaci lockup, transparent |
| `assets/logo-timaci.png`, `logo-timaci-academy.png` | Original supplied logo JPEGs (white bg) |
| `assets/logo-licensed.png` | "Timaci Licensed" badge (serif, white bg; use `mix-blend-mode:multiply` on light bgs) |
| `assets/anna-goodwin.jpg`, `assets/megan-ullmann.jpg` | Team portraits (supplied by client) |
Request vector (SVG/AI) versions of the logos from the client for production; the PNGs were extracted from raster logos.

## Files
- `Timaci Academy Portal.html`: Method portal entry
- `Timaci Pro Portal - Grow Your Practice.html`: Grow portal entry
- `Timaci Couples Program.html`: Couples app entry
- `Timaci Program Ebook.html` + `paged.polyfill.js`, `paged_book_viewer.js/.css`: ebook (Paged.js)
- `Timaci Brand Foundation.html`, `Timaci Packages & Pricing.html`, `Timaci GoHighLevel Integration Spec.html`: reference docs
- `portal/portal.css`: shared tokens + all portal styles (the "white-not-purple overrides" block at the end is the current source of truth)
- `portal/grow.css`: Grow-specific styles
- `portal/shell.jsx`: Sidebar, TopBar, Icon, ProgressRing, primitives
- `portal/screens-a.jsx`: Today, Curriculum, Lesson
- `portal/screens-b.jsx`: Clients, Client profile, Toolkit, Worksheets, License
- `portal/grow-screens.jsx`: Grow screens
- `portal/lessons-data.js` / `data/lessons.json`: the 20 Method lessons (structured)
- `portal/tools-data.js`: 8 worksheets, phases, sample clients
- `portal/marketing-data.js`: Grow lessons, leads, scripts (draft)
- `couples/couples.css`, `couples/couples-screens.jsx`, `couples/couples-data.js`: Couples app

## Deployment
To build and publish this online, continue in **Genspark Code**, using this README and the bundled references as the spec.
