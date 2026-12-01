# Nutriyet — Progress Tracker

_Last updated: 2026-12-01 · Auto-maintained. Update at the end of every milestone._

## Latest: Phase 0 rule alignment + Phase 1 measurement & consent (2026-12-01, awaiting approval)

Approved wording on strip/popup, popularity claims removed, stale-rating repair, consent
banner + gated GA4/Meta with ecommerce events and deduplicated purchases, UTM attribution.
Released 0062666 (2026-12-01). Owner Admin steps done the same day: Growth copy, threshold
₹299, HEALTHY20 (min ₹499, cap ₹50, per-user 1, public), Recalculate ratings. Pending:
GA4/Pixel IDs (runbook `docs/guides/measurement-launch.md`). Cart coupon messaging fix
awaiting approval. Phase 2+ not started.

**Future task (not started, not created):** trial offer ₹30 OFF above ₹199 for new retail
customers — needs a first-order eligibility rule (Phase 2 plan, item 2c) before it can be
offered safely.

## Previous: About page CMS, team profiles & social links (2026-11-30, awaiting approval)

`/admin/about` editor (draft → preview → publish, section order/visibility, team, photos,
founder message, mission/vision) + one social-links manager feeding footer, About page and
structured data; no migration (rows in `HomeSection`). Owner to supply: founder message,
team names/photos/bios, mission & vision, behind-the-scenes photos, verified social URLs.

## Previous: Admin brand theme + Marketing Hub consent & insight (2026-11-30, complete)

Full admin audit (66 routes × 3 widths), admin on brand tokens, unsubscribe/consent
enforcement, honest Marketing Hub metrics + health panel, segment refinements, email
preview, rebranded emails; detail in `CHANGELOG.md`. Owner actions pending: live popup copy,
email provider status, consent policy for existing customers.

## Previous: Journal editorial redesign (2026-11-30, complete)

Journal index + article pages rebuilt as an editorial publication on the real posts (topics
= tags, search incl. article text, recipe blocks, prev/next); scheduled-post visibility bug
fixed; detail in `CHANGELOG.md`. Verified: typecheck/lint/build (shared JS 103 kB), unit
tests 321 passed (lib/journal.test.ts new), Journal interactions 18/18, 9-width sweep.

## Previous: Customer pages redesign — About, product, cart, sign-in (2026-11-30, complete)

About rebuilt as a makhana/Mithila heritage story from the brand docs and live photography;
product page, cart, empty states, sign-in panel and account dashboard refined; detail in
`CHANGELOG.md`. Verified: typecheck/lint/build (shared JS 103 kB), 180 public + 63 signed-in
loads at 9 widths (0 overflow/errors), shopping journey 31/31, cart/PDP interactions 10/10.
Not exercised locally: phone-OTP and Google sign-in UI (keyless build hides them; unchanged).

## Previous: Mobile shopping UX refinement (2026-11-30, complete)

De-duplicated homepage products, slider → spotlight band, Spin after Best sellers, category
pill rail, PDP sticky bar on arrival, header search where the tab bar hides, wishlist tab
count; detail in `CHANGELOG.md`. Verified: typecheck/lint/build (shared JS 103 kB), 72-load
sweep (8 pages × 9 widths, 0 overflow/errors), signed-in journey on a local copy all pass.

## Previous: Mithila redesign — indigo/haldi/sindoor identity (2026-11-30, complete)

New storefront palette (indigo brand on rice-paper white, haldi/sindoor/leaf accents), Fraunces
headings, new hero, category bento, product cards and Spin entry; detail in `CHANGELOG.md`.
Verified: typecheck/lint/build (shared JS 103 kB), 280-load sweep (8 widths + dark), clip check,
shopping smoke 17/17, spin → sign-in → claim on a local copy.

## Previous: Website visual identity from the Spin & Win palette (2026-11-29, complete)

Colour roles (cream/forest/saffron/coral/turquoise/gold) applied across the storefront; detail
in `CHANGELOG.md`. Verified: typecheck/lint/build (shared JS 103 kB), 246-load sweep
(34 routes × 7 widths + dark), shopping smoke 17/17. Not tested locally: phone OTP, Google,
Razorpay payment/order (keys blank; code untouched).

## Previous: Responsive refinement + Spin & Win festive redesign (2026-11-29, complete)

Adaptive 3:4 product photos (`ProductPhoto`), recomposed phone listings and homepage
sections, and a festive redesign of `/spin` + its entry (detail: `CHANGELOG.md`).
Verified: typecheck/lint/build (shared JS 103 kB), 212-load sweep (34 routes × 6 widths +
dark), shopping smoke 17/17, full spin → sign-in → claim flow on a local DB copy.
Open: tablet "how to play" steps wrap to 3–4 lines; homepage marketplace banner needs
corrected + phone artwork (admin); powder sizes "250" lack units (admin).

## Previous: Storefront redesign — heritage/editorial (2026-11-26 → 2026-11-27, complete)

Header/nav/footer, homepage, product page, catalog and cart redesigned to the approved
heritage/editorial direction (detail: `CHANGELOG.md`). Verified: 314-load sweep
(34 routes × 9 widths + dark), interaction smoke, typecheck/lint/build, shared JS 103 kB.
Open: intermittent React #418 (seen on `/login`, once at 320px elsewhere — not
reproduced); `/products` filter sidebar still lists categories with 0 products;
delivery/returns wording ("Pan-India delivery", "Easy returns") awaits final policy per
the brand FAQ. Admin to-dos: enable Hero Banner (top), update Categories subtitle and
Testimonials title, fix banner typos, add units to "250" sizes, review product claims.

## Previous: Storefront de-templating pass (2026-10-05 → 2026-10-07, complete)

Presentational-only design pass across nav, typography, decoration, elevation
and a branded 404, plus three real fixes (dead elevation variants, missing
focus rings, rail-arrow overrun). Full detail + commits: `CHANGELOG.md`.
_Resolved: the "N products" label wrap at 320px on category pages was fixed by
the catalog shell redesign (`bda1bf5`); re-verified 2026-10-24 at 320–1280px._

## Previous: JNV Code Studio (2026-07-24, in progress — /loop build)

New learning module at `/jnv/code-studio`, additive alongside the Notes
Portal (untouched, still works exactly as before). Students write and run
HTML/CSS/JavaScript (live iframe preview) and Python (Pyodide, console
output) entirely in the browser, with syntax highlighting/autocomplete
(CodeMirror 6), 13 starter projects + a Blank option per language, and a
session-only AI Coding Mentor (own persona, distinct from Nutri and Byte).
**Zero server-side project storage by design** — no new Prisma models, no
upload endpoint; all code drafts and preferences live in the student's own
`localStorage` only. See `docs/jnv-smart-class.md` and `CHANGELOG.md`.
Verified via typecheck/lint/build, curl smoke tests, and a live end-to-end
Mentor response against the dev Groq key — **not yet browser-click-through
tested** (CodeMirror mount, preview iframe, Pyodide execution, localStorage
persistence across reload). Remaining in the active `/loop`: that browser
pass, plus a bug/perf/a11y/security sweep of the new module.

## Previous: JNV Smart Classroom Platform (2026-07-21)

Isolated education mini-platform, unrelated to commerce: `/admin/jnv` (RBAC
key `jnv`) for teachers/admins, `/jnv` (unlisted, no login) for students —
Classes 6–10, nested subject folders, notes/slides/PDFs/images/audio/video/
assignments, announcements, search, favorites + continue-learning. Base
module shipped 2026-07-20 (commit `f54d806`); since then an active `/loop`
has transformed it into a premium smart-classroom experience: wide-screen
layout for smart boards, Classroom Presentation Mode (laser pointer, dark
stage, keyboard shortcuts, chapter nav), a dedicated resource-aware CS
teaching AI ("Byte", isolated from the storefront assistant) with a Teacher
AI Toolkit for generating lesson plans/quizzes/worksheets, Most Downloaded/
Recently Added rails, an accessibility pass (fixed a systemic light-mode
contrast issue), an SSRF fix for the new AI resource-context fetches, and a
module-wide error boundary. See `docs/jnv-smart-class.md` and
`CHANGELOG.md` for the full breakdown. Remaining, tracked in the active
`/loop`: folder drag-reorder/move UI (backend actions already exist), a
live authenticated upload-dialog smoke test, wiring the Teacher AI
Toolkit's resource-picker (backend already supports generating from an
existing resource), and — not fixable from the app — a Cloudinary account
security setting currently blocking all PDF delivery in production
(confirmed empirically; needs the account owner to change it).

## Previous: Competitor Intelligence (2026-07-10)

Market-research module inside the AI Marketing hub (`/admin/social/intelligence`,
`social` RBAC key): learn from the market — trends, gaps, original ideas — never copy.

- **CI1** — Schema (`competitor_intelligence` migration, additive): `Competitor`
  (watchlist, priority/pause, 9 seeded Indian healthy-snacking defaults),
  `CompetitorSignal` (admin-recorded public observations), `IntelligenceReport`
  (profile/trends/gaps, cached per `(kind, periodKey)`), `ContentIdea` (scored
  daily batches) + `StoreSetting.intelligence` blob.
- **CI2** — Engine + AI (`lib/intelligence/`): idempotent cycle (stale-profile
  refresh 3/run priority-first, weekly + monthly trends, weekly gap report,
  daily ideas batch after configurable IST hour); Groq seam with deterministic
  keyless fallbacks; anti-copy guardrails hard-coded into every prompt; ideas
  scored 0–100 on 7 dimensions, "Recommended" ≥ `minIdeaScore` (default 90).
- **CI3** — Admin UI: Intelligence dashboard (weekly/monthly insights, seasonal/
  festival opportunities, trend heatmap, engagement comparison, gap report, top
  themes, ideas preview, competitor overview), competitor manager (CRUD, pause,
  signal recorder, re-analyze), ideas board (score breakdown, shortlist/dismiss,
  Use → fresh original draft into the Queue). Cron `/api/cron/intelligence` via
  the existing GitHub Actions workflow.
- Verified: typecheck/lint/build green; shared First-Load JS unchanged (103 kB);
  migration applied to Neon. _Live cron round-trip pending: dev machine's network
  has broken IPv6 to Neon (Prisma engine picks the IPv6 answer) — verify via the
  GH Actions cron log after deploy._

## AI Marketing Automation Hub (2026-07-08, in progress)

Auto-generates + publishes social content (Instagram-first) from the catalog —
no daily manual captioning. New `/admin/social` section (`social` RBAC key).

- **S1** — Schema (`social_automation` migration, additive): `SocialPost`,
  `SocialCampaign`, `SocialTemplate`, `SocialAccount` + enums and
  `StoreSetting.social` blob. New `social` permission + nav item; Instagram env
  (`INSTAGRAM_ACCESS_TOKEN`/`BUSINESS_ID`/`API_VERSION`) + `CRON_SECRET` with
  `isConfigured.instagram()` keyless gate.
- **S2** — `lib/social/`: client-safe 4-week content-strategy catalog, settings
  resolver (growth-settings pattern), status labels/transitions, image picker,
  and the AI generator (`generateSocialPost`) — keyless fallback, `generateText`
  + defensive parse, health-claim safety (prompt rules + banned-word stripper),
  uniqueness via recent hook/hashtag injection + `contentHash` dedup.
- **S3** — Pipeline: `planDuePosts` (IST-aware, idempotent per campaign+daypart+
  day, product/angle rotation), `publishDuePosts` (atomic claim → publish),
  Instagram Graph API adapter (single + carousel, keyless mock), cron route
  `/api/cron/social`, and a free GitHub Actions every-30-min scheduler.
- **S4** — Admin UI + `AdminResult` actions + queries + Zod: Dashboard, Calendar,
  Queue, Scheduled, Published, Failed, Campaigns, Analytics, Templates, Settings.
  Generate/plan/run-cycle, approve/reject/schedule/publish-now/edit/regenerate/
  delete (+ bulk), campaign editor (product multiselect), settings & templates.
- Verified: typecheck/lint/build green; shared First-Load JS unchanged (103 kB);
  DB-free logic smoke (generation, claim-safety, image pick, mock publish).
  _Live DB round-trip smoke pending Neon availability._

## SEO & Marketing Growth loop (2026-07-07, in progress)

- **S1** — Sitemap now includes `/quiz` (AI assessment) and `/b2b` landing
  pages; blog Article JSON-LD hardened per Google's Article guidelines
  (`mainEntityOfPage`, `url`, `publisher.logo`, author URL). Verified against
  the production build (sitemap.xml + rendered article JSON-LD).
- **S15** — Blog **Table of Contents** (explicitly requested, P2). New
  `buildToc` post-processes sanitized article HTML to inject slugified `id`
  anchors into h2/h3 headings and returns the heading list; a plain-anchor
  `TableOfContents` "On this page" card renders when an article has ≥3
  headings. Headings get `scroll-mt-24` so jumps clear the sticky header.
  Improves reading experience and can earn Google "jump to" links. Verified:
  6 slugged anchors + TOC card on the live article.
- **S14** — Two heavily-promoted landing pages (`/quiz` AI Health Assessment,
  `/affiliate`) had bare metadata objects — no Open Graph, no Twitter card
  (quiz had no canonical either). Switched both to `buildMetadata` for full
  parity with the rest of the site. Verified canonical + og:title +
  twitter:card render on both.
- **S13** — Added the missing Pinterest channel to `ShareButtons` (explicitly
  in the brief). Image-centric, so it appears only where a media image exists —
  product pages (product image) and blog articles (cover image) — a strong
  discovery channel for food/wellness content. Verified: "Save to Pinterest"
  renders on both PDP and articles.
- **S12** — The contact page's real FAQ accordion (delivery, shipping,
  returns, tracking) now emits `FAQPage` structured data + a breadcrumb. New
  `faqSchema` helper marks up the existing on-page Q&A (no fabricated content),
  aiding search + AI/LLM understanding. Verified: FAQPage with 4 Question
  entries in served HTML.
- **S11** — Extended S10 to the homepage/DB-SEO pipeline: the root
  `generateMetadata` Twitter card now falls back to the brand X handle
  (`@nutriyet`) when the admin hasn't set a `twitterCreator`, so every page
  (not just `buildMetadata` ones) carries `twitter:site`/`creator`. Admin
  override still wins. Verified: homepage now emits both tags.
- **S10** — Two clean wins: (1) `buildMetadata` Twitter cards now carry
  `site`/`creator` = `@nutriyet` (derived from the social URL), adding brand
  attribution to X cards site-wide (products, categories, blog, about, …).
  (2) The blog index emits `Blog` + `BlogPosting` structured data (new
  `blogListSchema`) so Google understands the article listing — parallel to
  the S5 collection ItemList. Verified in served HTML on /about + /blog.
  Note: the homepage/DB-driven pages use the admin SEO manager (separate
  pipeline), so their cards are owner-controlled.
- **S9** — Affiliate share experience: the referral card's mobile-only native
  share (copy-only fallback on desktop) is replaced with explicit one-tap
  WhatsApp/X/Facebook/copy channels carrying a ready-to-send referral message —
  WhatsApp-first for India, and working on desktop where many affiliates manage
  sharing. Reuses the S3 `ShareButtons`. Typecheck/lint/build clean.
- **S8** — Newsletter subscribers (captured in S2/S4) are now actionable in
  admin: a new **Subscribers** page (`/admin/subscribers`, marketing-gated) lists
  every signup with source + date + active/unsubscribed status, shows the active
  count, and exports active subscribers to CSV for use in the Marketing Hub or
  any email tool. Verified: route compiles + auth-guards (307 → login).
- **S7** — Brand-authority / E-E-A-T: the site-wide `Organization` schema now
  carries a `contactPoint` (customer support, email, `areaServed: IN`, en/hi)
  and `areaServed`; the About page gains a breadcrumb (was the only main page
  without one), `AboutPage` + nested `Organization` structured data, and a
  richer meta description. Verified in served HTML (AboutPage + BreadcrumbList
  on /about, ContactPoint site-wide).
- **S6** — Product pages get a share row (WhatsApp/X/Facebook/copy-link) at the
  foot of the info column — WhatsApp-first product discovery, dominant in India.
  Reuses the S3 `ShareButtons`; the existing Product OG/Twitter metadata powers
  the rich previews. Verified in served HTML + desktop screenshot (clean,
  uncluttered placement under the AI assistant).
- **S5** — Collection pages now emit `ItemList` structured data: the `/products`
  "Shop all" landing page and every category page list their visible products
  (positioned links + names + images) via a new `itemListSchema` helper. Helps
  Google understand the listing for list rich results and product discovery.
  Verified in served HTML (12 ListItems on /products; category numberOfItems
  matches the catalog).
- **S4** — Newsletter signups now get a branded welcome email (was silent).
  `newsletterWelcomeEmail` (confirms subscription, invites the free AI Health
  Assessment + first-order reward); `subscribeToNewsletter` sends it once on a
  genuinely new subscription (re-subscribe stays silent), best-effort so a mail
  failure never fails signup. Keyless-safe via the console stub. Verified by a
  new-vs-resubscribe detection smoke.
- **S3** — Blog articles now carry the full sharing + retention loop: reading
  time in the byline, `ShareButtons` (WhatsApp/X/Facebook/copy-link, pure
  share-intent URLs, no SDKs) at the top and end of every article, and a
  deep-green newsletter CTA band (`source="blog"`) after the content.
  Verified in served HTML + 390px screenshot.
- **S2** — The footer newsletter form now actually works (it was decorative).
  Additive `newsletter` migration (`NewsletterSubscriber`: unique email,
  source, unsubscribedAt), rate-limited idempotent `subscribeToNewsletter`
  server action (guests welcome; re-subscribing reactivates), and a client
  `NewsletterForm` with busy/success states in the footer band. Verified by
  DB round-trip (subscribe → unsubscribe → re-subscribe) + rendered form.
- Also landed today (separate loops): premium variant management A1–A8
  (see CHANGELOG "Admin Experience & Variant Media") and storefront
  craftsmanship C6–C11.

## Snapshot

| Item                | Status                                                          |
| ------------------- | -------------------------------------------------------------- |
| Build               | ✅ passing (`next build`; affiliate routes included)            |
| TypeScript          | ✅ `tsc --noEmit` clean                                         |
| ESLint              | ✅ clean                                                        |
| Runtime smoke       | ✅ Premium UI verified; **Marketing Hub verified end-to-end** (2026-06-29 — cron dispatch, recurring re-arm + child, automation dedup, open/click tracking, env-gated channel no-op; see Marketing Hub section) |
| Database (Neon)     | ✅ live, migrated (…`affiliate_program`, `marketing_hub`, `marketing_automation`, `push_subscriptions`, `analytics_tracking`), seeded |
| Current milestone   | **M0–M6 + RBAC + CMS + Affiliate Program + Admin bulk actions + Marketing Hub + Advanced analytics — production-ready** |

## Design refinement — button + modal systems (2026-07-07)
Primary Button `default` variant recrafted with a `.btn-solid` treatment (inset
top sheen + brand-tinted elevation that deepens on hover, replacing the flat
opacity-fade) — lifts every buy button/CTA at once. Base Dialog refined: black/45
focus scrim (was black/10), shadow-elev-3 depth, gentler settled entrance — lifts
every modal (welcome/AI popup, lightbox, dialogs). `components/ui/button.tsx`,
`app/globals.css`, `components/ui/dialog.tsx`. Shared First-Load unchanged (103 kB).

## Design refinement — About page editorial story (2026-07-07)
About reworked from a thin 3-card template into an editorial brand story: gold
"Our story" eyebrow + Fraunces headline, a "From the heart of Mithila" deep-green
pull-quote (authentic brand roots), values in one cohesive dividered panel with
gold thin-stroke icons. `app/(storefront)/about/page.tsx`. No bundle change.

## Design refinement — cohesive trust band (2026-07-07)
Homepage product-promises row reworked from 6 identical bordered cards into a
single considered band: bare gold thin-stroke icons, softer labels, desktop
hairline dividers; mobile airy 2-col. Real-stats cards kept. `trust-section.tsx`.
CSS-only; shared First-Load unchanged (103 kB).

## Design refinement — editorial section headings (2026-07-07)
Storefront section titles moved from the body sans (Hanken bold) to the brand
editorial serif (Fraunces `font-heading`, semibold, refined leading/tracking),
matching the hero's voice; the repeated primary→gold gradient accent bar became
a quieter solid-gold hairline. Homepage `SectionHeading`, PDP/order-success
`RecoSection`, FBT bundle. CSS-only; shared First-Load unchanged (103 kB).

## Phase 2 (Revenue/Growth/Conversion) — Product rich-result SEO (2026-07-07)
Completed the PDP Product JSON-LD for Google rich results (organic CTR / free
acquisition): AggregateOffer now has highPrice + itemCondition + priceValidUntil
+ url (was lowPrice-only); aggregateRating gains bestRating/worstRating;
individual Review nodes from real approved reviews. Server-rendered, no bundle
change. `app/(storefront)/products/[slug]/page.tsx`.

## Phase 2 (Revenue/Growth/Conversion) — Buy-it-again reorder (2026-07-07)
Every past order (list card + detail) now has a one-tap "Buy it again" that
re-adds its still-available items to the cart at current server-authoritative
prices (skipping now-unavailable ones) and routes to checkout — the core
repeat-purchase/LTV lever for a consumables brand. `lib/actions/orders.ts`
(getReorderItems), `components/account/buy-again-button.tsx`. No API/DB/auth
change; reuses cart store + pricing. Shared First-Load unchanged (103 kB).

## Phase 2 (Revenue/Growth/Conversion) — FBT one-tap bundle (2026-07-07)
The PDP "Frequently bought together" strip is now an interactive Amazon-style
bundle: co-purchased companions render pre-selected with a live combined total
and a single "Add N to cart" adds them all at once (AOV lever).
`components/storefront/frequently-bought-together.tsx` (reuses cart store +
pricing; in-stock only; falls back to the passive strip below 2 companions).
No API/DB/auth change. Shared First-Load unchanged (103 kB; PDP +1 kB).

## Phase 2 (Revenue/Growth/Conversion) — AI Assessment real recs (2026-07-07)
The health-quiz result now recommends REAL, in-stock, goal-matched catalog
products (add-to-cart ready, works logged-out) instead of hard-coded search
links — the AI moat + a direct conversion path, honoring "only in-DB in-stock
recs". `lib/quiz/recommend.ts#getQuizRecommendedProducts` maps focus tags →
products via the existing search (active-only), filters in-stock, round-robins +
dedupes, backfills with in-stock best-sellers; `completeQuiz` returns them
(best-effort); `health-quiz.tsx` renders a "Snacks picked for you" grid. No
scoring/API/DB/auth change. Shared First-Load unchanged (103 kB).

## Phase 2 (Revenue/Growth/Conversion) — order-success retention (2026-07-07)
Post-purchase page turned from a dead end into a retention+discovery moment
(additive; no logic/API/DB/auth change): delivery-reassurance strip (cuts WISMO
support load), "Popular with our customers" cross-sell (existing `getBestSellers`
+ `RecoSection`, excludes just-purchased items → repeat purchase/AOV), and a
conditional AI-Assessment invite (only when the shopper has no HealthQuizResult).
`app/(storefront)/checkout/success/page.tsx`. Shared First-Load unchanged (103 kB).

## Latest: Auth Redesign — Phone-OTP login + profile completion (2026-07-06)
Mobile number + OTP is the primary sign-in (email + Google kept as a full alternate
panel); backend reused — phone auth is a second NextAuth Credentials provider.
- **Schema** (migration `phone_auth_profile`): `User.phone` unique (legacy values
  normalized to `+91…` + deduped in-migration), `phoneVerified`, `gender`, `dob`.
- **OTP**: `lib/otp.ts` — crypto 6-digit, sha256-hashed in `VerificationToken`, 5-min
  TTL, MSG91 delivery (`MSG91_AUTH_KEY`/`MSG91_TEMPLATE_ID`); dev keyless toasts the
  code, production keyless hides phone login (classic email card unchanged).
  **MSG91 keys pending on the owner's side (DLT registration in progress).**
- **Login** (`components/auth/auth-shell.tsx`): phone → OTP → in, all client-side view
  switches; `OtpInput` (auto-advance/paste/SMS-autofill/resend); premium email panel.
- **Profile completion** (`/account`): avatar (direct-to-Cloudinary, user-scoped
  signature route), gender + DOB, email change w/ re-verification, set/change
  password, phone add/change with inline OTP. Header Sign in is now a filled pill CTA.
- Same-day: welcome popup + quiz redesigned into premium staged experiences
  (benefit cards, hero assessment CTA, coach lead-ins, analyzing beats).

## Conversion Optimization — Phase 1 (2026-07-05)
Additive signup-conversion features, all admin-toggleable via the new `StoreSetting.growth` JSON blob
(migration `growth_conversion`; also new `HealthQuizResult` model + `QUIZ_*`/`POPUP_*`/`COUPON_CLAIM`/
`STICKY_CLICK` event types). Existing analytics/checkout/admin/AI untouched.
- **AI Health Score Quiz** (`/quiz`): 6 questions → deterministic 0–100 score + band + rule-based recs
  (optional Groq summary) → **quiz-first, signup-to-unlock** (`quizSignup` creates user + claims the
  anon result + grants the shared welcome coupon + signs in; `claimQuizForCurrentUser` on `/account`
  covers Google/normal-register). Premium animated stepper + SVG score gauge (no new deps). Dashboard
  "My Health Score" card. `lib/quiz/*`, `lib/actions/quiz.ts`, `lib/queries/quiz.ts`.
- **Smart Welcome Popup**: first-time + logged-out only, not on checkout, once/24h, after 10s or 40%
  scroll. **Sticky Offer Bar**: dismissible 24h, Get Coupon + Take Assessment. **Trust Section**
  below the hero: static badges + REAL DB stats above a threshold (never fabricated).
- **Welcome coupon**: shared public `WELCOME20` (PERCENT 20, one-use), synced on admin save.
- **Analytics**: quiz/popup/sticky funnel events → new **Conversion & growth** section on
  `/admin/insights` (`lib/queries/conversion.ts`).
- **Admin control** `/admin/growth` (`appearance` perm): feature toggles + coupon + copy.
- Verified (18/18 data-path + logic checks). Typecheck/lint/build green; shared First Load JS still
  103 kB (`/quiz` route 9 kB, lazy).

## Analytics accuracy fixes (2026-07-04)
Audited the new journey/heatmap tracking against live data (read-only DB audit script) and fixed
three real bugs that made metrics unrealistic:
- **Identity fragmentation** (broke the funnel — Landing showed ~4%): concurrent first-load beacons
  each minted a fresh anon id before the httpOnly cookie landed, splitting one shopper into many
  sessions (71 product-viewers had no page-view; only 7 had both). Fix: durable client id
  (`lib/client-id.ts`, localStorage `nut_cid`) sent as `cid` on every `/api/track` + `/api/replay`
  beacon; server prefers it over the cookie.
- **Clicks lost to late engine start** (heatmap — add-to-cart showed 31 views / 0 clicks despite 114
  CART_ADDs): the engine waited for requestIdleCallback/2.5s, attaching its click listener after the
  clicks happened. Fix: `engagement-tracker.tsx` starts the engine right after first paint + on first
  interaction. Also IO threshold `0.4 → [0, 0.5]` so footer/hero get fair impressions.
- **No confidence gating** (footer with 1 view/1 click read as "100%, top section"): added
  `lib/analytics-confidence.ts` floors — heatmap sections scored/ranked only above 25 impressions
  (else `score=null` → "Collecting data", never crowned); AI journey/heatmap builders return "Not
  enough data yet" below 30 sessions / 150 impressions; `heatFacts` no longer leaks null-score
  sections to the model; UI shows "Low confidence" badges + shortfall notes.
Verified end-to-end (12/12 checks: attribution, gating both directions, ranking floor, real AI
output). Typecheck/lint/build green; First Load JS still 103 kB.

## Journey + Heatmap + Rage + Session Replay analytics (2026-07-04)
Four **additive** sections appended to `/admin/insights` (`ai` permission) — existing charts/KPIs/
AI untouched; everything degrades to empty states and works keyless. Migration
`journey_heatmap_replay` (`HeatStat`, `SessionRecording`, `UserEvent.path/city/region`,
`HOME_VIEW`/`PAYMENT_START`/`RAGE_CLICK` enum values).
- **Customer Journey Analytics** — 11-stage funnel (Visitor→Landing→Homepage→Category→Product→
  Search→Add-to-cart→Checkout→Payment→Order success→Returning customer); per stage: users,
  conversion%, drop-off%, exit-rate, avg time-to-next, prev-period delta. Filters: device / source /
  product / state / city (URL-driven). AI drop-off diagnosis. `lib/queries/journey.ts`.
- **Website Heatmap Analytics** — engagement score 0-100 per `data-heat` section (clicks/click-rate/
  hovers/taps/time-in-view) + per-page scroll depth. Pre-aggregated daily `HeatStat` counters via
  `/api/heat` beacon (no per-interaction rows). AI best/worst + UI/CTA tips. `lib/heat-sections.ts`,
  `lib/queries/engagement.ts`.
- **Rage-click detection** — 3+ rapid same-spot clicks → `RAGE_CLICK`; grouped by element+path with
  delta; AI explains the top issue.
- **Session Replay** — anonymized, 25%-sampled recordings (cursor/scroll/click coords + paths only,
  never DOM/text/PII); `SessionRecording` (JSON chunks, size/page caps, 30-day retention);
  dependency-free rAF player (scrub + speed). `/api/replay` beacon.
- **Tracking**: lazy client engine (`engagement-tracker.tsx` → `engagement-engine.ts` after idle;
  one batched heat + replay beacon per page; passive listeners) — shared First-Load JS stays 103 kB.
  `JourneyTracker` (HOME_VIEW), checkout (PAYMENT_START), coarse geo via `lib/geo.ts` (no IP stored).
- Verified end-to-end (20/20 synthetic-pipeline checks incl. real Groq AI output; self-cleaning
  script). Typecheck/lint/build green.

## Advanced analytics (range-scoped) + exports (2026-07-04)
The BI dashboard's promised follow-up wave. New **`lib/queries/analytics.ts#getRangeAnalytics`** —
admin-chosen range (today / yesterday / 7d / 30d / custom ≤ 366d) always compared against the
same-length previous window: **conversion funnel** (visitors → product views → cart adds →
checkout starts → purchases, with per-stage % and "tracking new" pending flags), **KPI cards with
deltas**, **geo** (top cities by revenue), **device + traffic-source breakdowns**, weakest-converting
products and **cart-recovery** stats. Outputs are plain JSON (Redis read-through cache safe) and
degrade to zeros/placeholders on fresh tracking. **Tracking additions** (migration on `UserEvent`):
new event types `PAGE_VIEW` + `CHECKOUT_START`; new `device` (UA-derived server-side, `lib/ua.ts`)
and `referrer` (external hostname only, no PII) columns + `createdAt` index. `VisitTracker`
(storefront layout) logs one PAGE_VIEW per browser session with the external referrer;
CHECKOUT_START fires from the checkout page; `/api/track` stays rate-limited. `UserEvent` grows
unbounded — a retention/rollup job is a noted future follow-up. **Insights page**: `RangeFilter`
(presets + custom dates via searchParams), KPI cards, dependency-free SVG charts, **`LiveStrip`**
(live visitors + today's orders/revenue + latest activity; polls a guarded server action every 45s,
pauses on hidden tab), rule-based `ActionPlan`. **Exports**: CSV at `/admin/insights/export`
(`?section=` narrows; opens in Excel) and a branded **PDF report** at `/admin/insights/report`
(`lib/pdf/analytics-pdf.tsx`, @react-pdf, ASCII `Rs.`), both `ai`-permission-guarded. The AI
summary/Q&A (`lib/ai/insights.ts`) is now grounded in the selected range's facts too. Typecheck/
lint/build green.

## Latest: Affiliate / Influencer Program (done)
Full referral-marketing program layered additively on orders, gated by a new `affiliates`
RBAC permission + `StoreSetting.affiliateEnabled`. Migration `20260628201357_affiliate_program`
(Affiliate, AffiliateClick, CommissionRule, Commission, Payout, MarketingAsset + enums +
StoreSetting fields: cookieDays/defaultCommission/minPayout). **Attribution**: `?ref=` last-click
`nut_ref` cookie (middleware) + `/ref/[code]` + click beacon; coupon-affiliate wins else cookie,
self-referrals excluded, snapshotted on `Order.affiliateId`. **Commission engine**
(`lib/affiliate/commissions.ts`): per-line on post-discount value (excl. tax/shipping), rate
precedence PRODUCT→CATEGORY→affiliate-override→ROLE→default; PENDING on confirm → mature after
return window at DELIVERED → APPROVED (lazy sweep, no cron) → batched into Payouts; voided on
cancel/refund. Notifies in-app + email each step. **Affiliate** UI at `/account/affiliate`
(apply, dashboard, QR, payout request); **admin** at `/admin/affiliates` (list/detail, rules,
payouts, settings, marketing-kit, analytics, CSV export). See CLAUDE.md §8c. Full gate green
(typecheck/lint/build); migration applied to Neon. Renders nothing when disabled — homepage/
checkout unchanged for non-referred orders.
- **Public landing** `/affiliate` (footer + sitemap) drives applications; smart CTA → dashboard.
- **Commission management** `/admin/affiliates/commissions`: status-filtered list + Pending/
  Approved/Paid/Cancelled totals; commission approval is **automatic** (delivered + return window
  → `matureCommissions`) with admin "Run maturation" + manual approve/cancel for edge cases.
- **Payout notifications**: approve/reject/mark-paid each send in-app + email; reject captures a
  reason and returns commissions to the available pool. Min withdrawal configurable in Settings.

## CMS roadmap (WordPress-style admin management; one phase per turn)
✅ **Phase 1 — Hero Slider Manager**: `HeroSlide` model + `/admin/hero` (drag-drop reorder,
duplicate, schedule, publish, live preview) + premium storefront slider after Stories.
Gated by `appearance` permission.
✅ **Phase 2 — Product page UX redesign + mobile**: redesigned `product-purchase.tsx`
(savings price block, nutrition highlight chips, larger variant pills + per-variant price,
44px quantity stepper, Buy-now-primary hierarchy, delivery estimate, free-shipping progress,
trust badges, **sticky mobile add-to-cart bar** via IntersectionObserver); polished reviews.
✅ **Phase 3 — Appearance & Website Settings**: extended `StoreSetting` (branding, theme
colors, announcement bar, contact + business hours + maps + WhatsApp, SEO defaults + favicon).
`/admin/appearance` manager; storefront wired (announcement bar, theme override, logo,
WhatsApp, footer hours, root `generateMetadata` SEO).
✅ **Phase 4 — Homepage Section Builder**: `HomeSection` model + registry
(`lib/home-sections.ts`); homepage refactored to a keyed section map rendered in admin
order; `/admin/homepage` (drag-drop reorder + show/hide). Additive — identical until edited.
✅ **Phase 5 — Banner Manager**: `Banner` model + named placements registry
(`lib/banners.ts`: homeTop / productsTop / categoryTop); `/admin/banners` (create/edit,
desktop+mobile images, link to product/category/URL, priority, schedule, publish toggle,
duplicate, delete) gated by `appearance`; storefront `<BannerStrip position>` renders active
in-schedule banners by priority (server component, renders nothing when empty — fully additive).
✅ **Footer/nav content pages**: every footer + nav link now resolves (no 404s).
Added `/contact` (working form → `ContactMessage` + email), `/blog` + `/blog/[slug]`
(`BlogPost`, CMS-ready, 3 seeded posts), `/support` (help hub), `/track` (public guest
order tracking → existing Order system), and `/shipping` `/privacy` `/terms` (`ContentPage`
override + professional code defaults in `lib/legal-content.ts`). Footer "Track Order" →
`/track`; sitemap + SEO/JSON-LD updated. Admin editors for these land in a later CMS phase.
Sanitization moved to `lib/sanitize.ts` (`sanitize-html`; isomorphic-dompurify breaks the
Node-21 build).
✅ **CMS fixes/upgrades**:
- **Favicon**: removed the `app/favicon.ico`/`app/icon.tsx`/`app/apple-icon.tsx` file
  conventions (they overrode `metadata.icons`); brand defaults now at `/brand-icon` +
  `/brand-apple-icon`; root metadata drives icons from `StoreSetting.favicon`, normalized via
  `cldUrl` (f_auto) so any uploaded asset (incl. a stale `.pdf`) is delivered as an image and
  the versioned URL cache-busts. Favicon upload accepts `.png/.ico/.svg`.
- **Banner Manager**: `Banner` gains optional `desktopImageDark`/`mobileImageDark`; `cldUrl`
  gains `gravity`(g_auto smart crop)+`dpr`; storefront uses a shared `BannerCard` with a
  responsive `<picture>` (mobile/tablet/desktop, auto mobile crop, dark variants w/ light
  fallback); admin form adds dark uploads + a live theme/viewport preview.
- **Logo sizing**: `StoreSetting` gains `logoHeight`/`logoHeightMobile`/`logoMaxWidth`;
  Appearance form exposes them; `Logo` applies them responsively via CSS vars (defaults
  32px/160px). Fixes the too-small storefront logo. (Note: existing logo/favicon assets were
  uploaded as Cloudinary `.pdf`; `cldUrl` now delivers them as images — re-upload a PNG/SVG for
  best quality.)
- **Homepage Section editor**: `HomeSection.content` JSON + `lib/home-content.ts` defaults;
  the 8 content sections (hero, aiBanner, headings, why-choose-us, testimonials) are fully
  editable (text, buttons, colors, list items) with live preview, save and reset-to-default;
  homepage is pixel-identical until edited. stories/heroSlider keep their own managers.
✅ **Premium UI/UX uplift** (refined motion + warm-gold accent + elevation + skeletons):
- **Design language** (`app/globals.css`): `--gold`/`--gold-foreground` tokens, `.shadow-elev-1/2/3`,
  reduced-motion-gated keyframes (fade-up, blur-up, shimmer), `[data-reveal]` scroll reveal.
  New shared `BlurImage`, `Reveal`, `EmptyState`, and skeleton building blocks.
- **Product card + states**: premium card (BlurImage, gold best-seller badge, savings, hover-lift),
  `loading.tsx` skeletons for products/categories/search/PDP, consistent `EmptyState` everywhere.
- **Homepage**: gold-accented section headings, overlay category cards, elevated hero/AI-banner/
  testimonials/why-choose-us, larger stories rail, footer trust row — CMS structure intact.
- **PDP**: full-screen gallery **lightbox** (zoom + thumbnail/keyboard nav), refined buy area.
- **Header**: desktop + mobile **search typeahead** (debounced, keyboard-nav,
  `/api/search/suggestions`), polished nav; cart/checkout sticky elevated summaries; wishlist
  heart micro-interaction.
- **Contact admin inbox** (`/admin/messages`, `customers` permission): view / New+All filter /
  search / mark handled / delete / reply; dashboard "new messages" banner. (Messages already
  persisted + best-effort email — this adds the missing admin view.)
⏳ Backlog: Admin editors (blog/legal) · Navigation Builder · Footer Builder · Media Library ·
popups/ads.

## Latest: Admin RBAC (sub-admins, permissions, store settings)
Roles `SUPER_ADMIN`/`ADMIN` with per-section `User.permissions`; new `StoreSetting`.
`/admin/admins` (main admin) adds/manages sub-admins (permission checkboxes, photo,
phone, contact email, address); self email/password + editable store contact/socials in
`/admin/settings`. Enforced in middleware + `guardSection` (pages) +
`requirePermission`/`requireSuperAdmin` (actions), all DB-fresh; dashboard widgets scoped
to permissions. (Deploy still requires `DATABASE_URL` at runtime — see the build fix.)

## Latest: AI Business Intelligence dashboard (insights upgrade)
Transformed `/admin/insights` (`ai` permission) from basic stats into a BI dashboard — all
**deterministic + lightweight**, reusing existing orders/products/users/carts/affiliates/campaigns/
returns data (no new tables, no AI required for the numbers). `lib/queries/bi.ts#getBusinessIntelligence`
(parallel aggregates, one ~90-day order fetch) computes: sales summary (today/week/month/year) + WoW/MoM
growth, 30-day revenue trend, run-rate month forecast, customer segmentation (new/returning/inactive/
high-value) + repeat rate + top customers, inventory velocity forecast (low/out-of-stock + days-to-
stockout), trending/declining + best-by-category + "worth promoting" (high-view/low-sale), cart
abandonment, affiliate + campaign snapshots, refund rate, best day/hour to promote, and rule-based
**smart alerts**. `lib/ai/insights.ts` adds a **natural-language summary** + **AI Q&A** via the Groq
seam, grounded in the computed facts, each with deterministic fallbacks (works with no key).
`askBusinessQuestion` server action powers the Q&A box. Charts are **dependency-free** SVG sparklines +
hover-tooltip bars. Mobile-friendly. Typecheck/lint/build green. Follow-up wave: PDF/Excel export +
scheduled weekly/monthly AI report emails.
- **Prod crash fix**: the page (server component) passed a `format` **function** prop to the client
  `MiniBars` — non-serializable across the RSC boundary → server-side exception in production. Replaced
  with pre-formatted `valueLabels` strings. Hardened so it can never crash: `getBusinessIntelligence`
  retries once (Neon cold start) then returns a safe empty snapshot; added an `app/admin/insights/
  error.tsx` route error boundary (rest of admin stays functional); empty datasets render empty states.

## Latest: Admin UI/UX polish + email logo branding
Purely presentational admin uplift (no logic/workflow changes): `app/admin/loading.tsx` skeleton on
every admin navigation; `AdminPageTransition` (pathname-keyed `animate-fade-up`, reduced-motion gated);
admin header now shows the **admin-uploaded store logo** (+ backdrop-blur + elevation); nav items get
premium hover/active (primary-tint pill, left accent bar, motion-safe icon scale); `PageHeader` gains a
divider for hierarchy; shared `Table` header gets a faint strip. Buttons/tables/dialogs/dropdowns
already had micro-interactions + mobile overflow. **Email branding**: the email shell now renders the
admin-uploaded logo (white pill on the green header, wordmark fallback) via a `<!--NUTRIYET_BRAND-->`
marker replaced in `sendEmail` (cached 5 min, fail-safe). Header/footer/invoice-PDF already used the
store logo, so the uploaded logo now flows everywhere customer-facing and auto-reflects on change.
Typecheck/lint/build green.

## Latest: CMS content editors (Blog + Legal)
Built the two missing admin content editors (CLAUDE.md §8b backlog), gated by `appearance`.
**Blog** (`/admin/blog`): `BlogPost` CRUD — title/auto-slug, excerpt, HTML content, cover image,
author, tag, publish toggle + date — with the shared `<BulkBar>` (publish/unpublish/delete);
content is `sanitizeRichText`-sanitized on save and revalidates `/blog` + `/blog/[slug]` + sitemap.
**Legal** (`/admin/legal`): per-page editor for Shipping/Privacy/Terms — `saveContentPage` upserts a
`ContentPage` override (sanitized), `resetContentPage` deletes it to fall back to the code default;
the editor pre-fills from the default HTML and shows Custom/Default status. (Contact inbox was already
shipped at `/admin/messages`.) Both added to the admin nav. No migration (models existed).
Typecheck/lint/build green.

## Marketing Hub (complete — full multi-channel campaign system)
A modular, production-ready marketing platform at **`/admin/marketing`**, gated by the new
`marketing` RBAC permission. Built across four waves; reuses existing users/products/coupons/
notifications/email/Groq. See CLAUDE.md §8d. Full gate green (typecheck/lint/build); all migrations
applied to Neon. Degrades gracefully — email→console without Resend, AI→heuristic without Groq, and
every channel/cron is keyless-safe.

**Data** (migrations `marketing_hub`, `marketing_automation`, `push_subscriptions`): `Campaign`,
`CampaignEvent`, `CampaignTemplate`, `AudienceSegment`, `AutomationRule`, `AutomationLog`,
`PushSubscription` (+ CampaignType/Status/Channel, SegmentType, AutomationTrigger enums).

**Engine** (`lib/marketing/`):
- **Audience** — `resolveAudience`/`countAudience` over 9 segment types (All, Customers, Affiliates,
  product/category buyers, Wishlist, Abandoned-cart, Inactive, Selected); recipients carry email +
  phone (`user.phone` ?? latest address).
- **Channels** — a per-channel **adapter registry** (`deliver.ts`). In-App (`notify`) + Email
  (`marketingEmail`) always work; **Push (VAPID/`web-push`), WhatsApp (Meta Cloud API), SMS (Twilio)**
  are real, **env-gated** adapters (`providers.ts`) that no-op until their keys are set.
- **AI** — `generateCampaignContent` via the Groq seam (generateText + JSON parse, heuristic fallback).
- **Conversion attribution** — click-redirect drops a `nut_campaign` cookie; `recordCampaignConversion`
  credits conversions/revenue in `createOrder` (7-day window).
- **Cron-ready dispatch** — `/api/cron/marketing` (CRON_SECRET, `vercel.json` daily `0 3 * * *` —
  Hobby-plan max; Pro can use `*/5`) runs
  `dispatchDueCampaigns` + `runAutomations`.

**Campaigns** — Compose (rich editor + image, AI assist, audience targeting with a **live recipient
count**, channel toggles + "needs setup" hints, attach product/coupon). Send now / schedule / save
draft. Tracking via `/api/marketing/open` (pixel) + `/click` (redirect). **Recurring** Daily/Weekly/
Monthly: a recurring campaign is a *series parent* (stays SCHEDULED) that spawns a one-off **child
snapshot** per occurrence (own per-occurrence analytics) and re-arms via `nextRun()` (skips missed
windows). Campaigns list = history with bulk delete/cancel + per-row send/schedule/duplicate/resend.

**Automations** — trigger-based flows (WELCOME / ABANDONED_CART / WINBACK / POST_PURCHASE) with a
delay, channels, AI-assisted content + optional coupon. `runAutomations` (same cron) computes
eligibility from user/order/cart/OrderEvent data, **dedups via `AutomationLog @@unique([ruleId, key])`**
(once per user, or per order for post-purchase), with catch-up bounds + per-run cap. Enable toggle +
"Run now".

**Segments** (saved audiences with live counts), **Templates** (6 built-ins + custom), **Overview**
analytics (sent/delivered/opened/clicked/conversions/revenue). **Web Push** opt-in on the account
page + additive SW `push`/`notificationclick` handlers (`public/sw.js` VERSION→v3, fetch/cache
invariant untouched). New env (`.env.example`): `CRON_SECRET`, VAPID keypair, `WHATSAPP_*`, `TWILIO_*`.

**Verified end-to-end (2026-06-29)** — ran the dev server against live Neon and drove the real HTTP
surfaces with an isolated `@example.test` user (no real customer messaged): `GET /api/cron/marketing`
→ `{processed:2, automated:8}` ran audience resolution + dispatch + automations in one call; one-off
campaign went `SENT` (sent 2 / delivered 2, In-App + Email); recurring parent stayed SCHEDULED and
re-armed exactly **+1 day** with a `SENT` child snapshot; automation logged 8 recipients and a 2nd run
returned `automated:0` (**dedup confirmed**); `open` → `200 image/gif` (openCount+1, OPEN event);
`click` → `307 /products` + `nut_campaign` cookie (clickCount+1, CLICK event); an all-channels send
gave `sent 5 / delivered 2` with **Push/WhatsApp/SMS no-op'ing cleanly** when unconfigured (no errors);
admin guard `307→/login`. Findings: (1) activating an automation also messages existing customers
matching the trigger within the catch-up window → **added confirm dialogs + an amber note to the
Automations UI** (commit `433de5c`); (2) campaign dispatch sends the audience synchronously per request
(automations capped at 500/run; large broadcasts are a batching/queue scale follow-up). Conversion
credit-on-order and AI copy generation are behind authenticated surfaces (cookie + Groq seam verified;
the order/admin halves not driven via curl). Test data fully cleaned up.

## Latest: Admin bulk actions (wave 3 — new moderation pages)
Built the two admin tables that didn't exist yet, with bulk baked in. **Reviews**
(`/admin/reviews`, `products` permission): moderation list (filter all/approved/hidden + search),
per-row approve/hide/delete, bulk approve/hide/delete + CSV export; `bulkReviewAction` recomputes
each product's rating aggregate so the storefront stays in sync (storefront shows only
`isApproved`). **Notifications** (`/admin/notifications`, `customers` permission): oversight of all
in-app `Notification` rows (filter all/unread/read + search by title/body/recipient), per-row delete,
bulk mark read / unread / delete. Both added to the admin nav (Star / Bell icons). Typecheck/lint/
build green.

## Latest: Admin bulk actions (wave 2)
Extended the bulk foundation to commerce + CMS modules. **Orders**: bulk status update
(`bulkUpdateOrderStatus` → shared `transitionOrderStatus`, emails per order) via a status
`<select>` in the bulk bar, sequential invoice-PDF download, CSV export, shipping-label stub
(future). **Returns**: bulk approve / reject / mark-refunded (`bulkReturnAction` reusing
`transitionReturnStatus`/`processRefund` + notifications; bulk refund settles to the original
method and skips COD/manual with a note). **Stories / Hero / Banners**: bulk publish / unpublish /
delete (card managers keep their existing drag/priority ordering). `<BulkBar>` gained an optional
`children` slot for inline controls. Typecheck/lint/build green. (Homepage Sections are a fixed
registry — show/hide + reorder only, no bulk delete. Reviews/Notifications have no admin table yet.)

## Latest: Admin bulk actions (wave 1)
Reusable bulk-selection foundation (`useBulkSelection` hook, floating `<BulkBar>` with built-in
confirm, `toastBulk`, client `downloadCsv`) + per-module `bulk<Entity>Action(ids, action)` server
actions returning `AdminResult<BulkOutcome>`. Wired into **Products** (delete/activate/deactivate/
feature/unfeature/export), **Categories** + **Coupons** (delete-safe/activate/deactivate),
**Customers** (activate/deactivate/safe-delete/export), **Messages** (close/delete), **Affiliates**
(suspend/reactivate/export) — each with select-all + per-row checkboxes. Delete policy: deactivate
+ safe hard-delete only (skip categories-with-products, deactivate used coupons, delete only
order-free customers, never touch admins). Typecheck/lint/build green. Remaining modules
(Orders/Returns/Stories/Hero/Banners/Reviews/Notifications) are follow-up waves.

## Milestones

| Milestone | Scope                                                | Status        |
| --------- | ---------------------------------------------------- | ------------- |
| M0        | Foundation                                           | ✅ Complete    |
| M1        | Storefront + Auth + Products + Account               | ✅ Complete    |
| M2        | Cart → Checkout → Razorpay → Orders                   | ✅ Complete    |
| M3        | Admin panel                                          | ✅ Complete    |
| M4        | AI (Groq): assistant, product chat, search, recs     | ✅ Complete    |
| M5        | Stories viewer, Cloudinary uploads, image optimization | ✅ Complete  |
| M6        | SEO, PWA, analytics, notifications, deploy            | ✅ Complete    |

## M6 deliverables (this session)
- **SEO**: `app/sitemap.ts` (static + products + categories), `app/robots.ts`,
  Organization + WebSite (SearchAction) JSON-LD in root layout, BreadcrumbList on
  product + category pages (`lib/seo.ts` helpers).
- **Images**: generated `app/icon.tsx`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`
  via `next/og`; `siteConfig.ogImage` → `/opengraph-image`.
- **PWA**: `app/manifest.ts`, `public/sw.js` (conservative network-first SW),
  `components/service-worker-register.tsx` (prod only), `app/offline/page.tsx`.
- **Analytics**: `components/analytics.tsx` (pluggable, no-op fallback) + env wiring.
- **Notifications**: `orderStatusEmail` (shipped/delivered/cancelled/refunded) sent
  from the admin `updateOrderStatus` action (best-effort, reuses Resend infra).
- **Hardening**: `/api/ai/chat` rate-limited via `limiters.ai` (Upstash, fail-open).
- **Docs**: `DEPLOYMENT.md` (Vercel + Neon + integrations + hardening checklist).

## Integrations (all optional; fallbacks active)
| Integration | Status in this env | Effect if blank                  |
| ----------- | ------------------ | -------------------------------- |
| Database (Neon) | ✅ live          | required                         |
| Groq        | ✅ configured       | AI shows friendly fallback       |
| Cloudinary  | ✅ configured       | admin images become URL-paste    |
| Razorpay    | set as needed       | checkout uses mock-success flow  |
| Resend      | set as needed       | emails logged to console         |
| Google OAuth| set as needed       | only credentials login shown     |
| Upstash     | set as needed       | cache + rate-limit are no-ops    |
| Analytics   | optional            | no script injected               |

## Risks / notes
- **Node 21.1.0 (EOL)** pins Prisma to 6. Use Node 20/22 LTS in production, then
  optionally bump Prisma 7.
- Neon **cold start** (`P1001`) on first connect after idle — retry once.
- Service worker interactivity (install/offline) is client-only — verify visually.
- Local smoke shows `localhost:3000` in sitemap/OG; production derives URLs from
  `NEXT_PUBLIC_APP_URL` — set it to the real domain on deploy.

## Next (operational, post-feature-complete)
Deploy to Vercel per `DEPLOYMENT.md`. Future iterations: real RAG (vector retrieval
behind the existing `lib/ai/retrieval.ts` seam), richer analytics/funnels, A/B tests,
more transactional notifications.
