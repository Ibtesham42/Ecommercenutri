# Changelog

All notable changes to Nutriyet, grouped by milestone. Dates are when the work
landed in this workspace. This project is pre-1.0; versions track milestones.

## [JNV PDF delivery] — 2026-12-14

### Fixed
- JNV Smart Class PDFs (and ZIPs) open, preview and download again, including files
  already uploaded. Cloudinary blocks their public URLs on this account, so they now go
  through `/api/jnv/file/[id]`, which redirects to a short-lived signed link.
- Print on a PDF opens the document itself instead of printing the portal page.
- Byte can read PDF text again (it was hitting the same block).

## [Cart coupon hardening] — 2026-12-01

No pricing, discount, shipping, redemption or checkout-validation change.

### Security
- The signed-in cart pricing preview no longer lets private coupon codes be probed
  faster than the coupon box allows: non-public codes share the existing 10/min coupon
  limit; over it the answer is generic (no existence, no reason, no discount).

### Fixed
- A failed cart pricing request no longer leaves "Checking HEALTHY20…" on screen: the
  cart says it will be checked at checkout, retries once, and recovers on success.

## [Cart coupon messaging] — 2026-12-01

No schema change, no pricing/discount/redemption change; server validation unchanged.

### Fixed
- Signed-out carts no longer say "applied at checkout after you sign in" for every cart:
  below the minimum they say "Add ₹X more to unlock ₹50 OFF with HEALTHY20."; at or
  above it, "₹50 OFF with HEALTHY20 is available. Sign in to apply your discount."
- Signed-in carts show the server-confirmed result for the current cart ("HEALTHY20 ·
  ₹50 OFF applied", "Add ₹X more…", "You've already used HEALTHY20.", or the server's
  reason) instead of "not applicable to this cart"; never "applied" before confirmation.
- A signed-in shopper below the minimum keeps the code; the hint updates as the cart grows.

## [Phase 0 rule alignment + Phase 1 consent-gated measurement] — 2026-12-01

No schema change or migration; no production data or settings touched.

### Changed
- Built-in offer copy = owner-approved wording (HEALTHY20 keeps its ₹50 cap, so every
  eligible order gets exactly ₹50): strip and popup offer "Get ₹50 OFF on orders above
  ₹499 with code HEALTHY20."; popup heading + live-threshold shipping line + "Shop Now".
  Default welcome code HEALTHY20; an app-created welcome coupon gets ₹499 min + ₹50 cap.
- Coupon value wording is built from the coupon's real terms (`lib/coupon-label.ts`):
  `/offers` (plus an explicit "Maximum discount" line), cart offer chips, the coupon
  dialog and the health quiz say "₹50 OFF" for HEALTHY20, never "20%". Phone strip shows the full text (was a hard-coded "20% off your first
  order"); coupon dialog and sign-in hint no longer promise "first order".
- Unverified popularity claims removed: "Best sellers"/"Bestseller" → "Our picks"/"Our
  pick" (curated flag, `sort=best-sellers` URLs unchanged); success page "Popular with our
  customers / Loved by the community" → "You might also like".
- Support saved reply quotes the live free-shipping threshold (was ₹499).

### Fixed
- Stale star ratings: deleting customers/sub-admins cascaded their reviews without
  re-syncing `Product.ratingAvg/ratingCount` (live: 2 products showed 5.0 with no
  reviews). Shared `lib/review-ratings.ts`; Admin → Reviews "Recalculate ratings". Seed no
  longer writes random ratings.
- GA4/GTM/Pixel used to load site-wide (incl. admin) with no consent check.

### Added
- Consent banner + "Cookie preferences"; consent-gated GA4/GTM/Meta Pixel on the
  storefront only; view_item / add_to_cart / begin_checkout / purchase (+ Meta equivalents)
  with server-gated, deduplicated purchases; UTM capture + traffic-source attribution;
  campaign link builder; cookie and privacy policy text naming Google/Meta.

## [About page CMS, team profiles & social links] — 2026-11-30

No schema change or migration; no production data touched.

### Added
- **Admin → About page** (`/admin/about`): edit every section's copy, hero and Mithila
  photos, founder message, team profiles (photo, name, designation, description, order,
  show/hide, add more), mission & vision, philosophy, quality steps, behind-the-brand
  photos, closing CTA; reorder and switch sections; **Save draft → Preview → Publish** and
  Discard. Admin-only `/about/preview` shows the draft with placeholders.
- **Social links manager**: platform, display name, validated URL, on/off, order — one
  place for the footer, the About page and search-engine profile data.
- About page sections: Why we exist, Founder message, Meet the team (Mithila arch
  portraits), Mission & vision, Behind the brand, Follow our journey (Instagram card).
- Team profiles supplied by the owner — Khalid Reza (CEO), Ibtesham Akhtar (CTO),
  Iftekhar Alam (Founder & CSO) — as default content with cropped 4:5 portraits in
  `public/team/` (editable/replaceable in the admin).
- Mission, vision and "What guides us" (the eight core brand ideas), a richer "Why we
  exist" story and two more quality steps — all written from the `Workflow/` brand docs.

### Changed
- `/about` renders the published CMS content; defaults are the existing approved copy.
  Founder, team, mission and photo sections stay hidden until the owner adds real content.
- Footer social icons come from the managed list (adds LinkedIn etc. when enabled).
- Appearance and SEO → Links no longer edit profile URLs (pointer to the new manager).

### Fixed
- Organization structured data listed placeholder handles (`instagram.com/nutriyet`…)
  instead of the store's saved profiles.

## [Admin brand theme & Marketing Hub consent] — 2026-11-30

No schema, pricing, coupon, order, payment or auth changes; nothing sent to customers.

### Added
- **Unsubscribe & consent:** signed unsubscribe link + RFC 8058 one-click headers on every
  campaign/automation email; public `/unsubscribe` confirm page + `POST
  /api/marketing/unsubscribe`; unsubscribed addresses (existing `NewsletterSubscriber
  .unsubscribedAt`) are skipped by campaigns and automations.
- **Marketing health** panel: channel readiness, reachable customers, subscribers,
  unsubscribes, popup claims/views, coupon-order share, repeat-purchase rate, automation
  outcomes (real counts; untracked metrics labelled).
- **Segment refinements:** first-time / repeat / high-value customers; new sign-ups /
  never ordered (JSON config, no migration). **Preview email** in Compose.

### Changed
- Admin uses the Mithila brand tokens (indigo actions, haldi markers, rice-paper ground).
- All emails rebranded (indigo header, gold rule); campaign template rebuilt with a footer
  (address, contact, unsubscribe). Popup subtitle default no longer claims "thousands".

### Fixed
- Campaign "Delivered" counted keyless console stubs as delivered.
- Admin customer page overflowed horizontally on phones.

## [Journal editorial redesign] — 2026-11-30

### Changed
- **Journal index:** magazine masthead, featured story band, story rows (photo beside
  text), topic pills from the posts' real tags with counts, and search across article text;
  shareable `?topic=`/`?q=` URLs; loading skeleton.
- **Articles:** larger reading type at a magazine measure, serif section heads, haldi
  pull-quotes, recipe Ingredients/Method blocks with numbered steps, standfirst, a closed
  "In this article" on phones (main sections only), previous/next, same-topic related.
- **Homepage Journal cards:** topic label + reading time.

### Fixed
- Mobile article contents listed every recipe sub-heading (~2,000px before the first line).
- Articles repeated their title as the first line of the body.
- Posts scheduled after server start stayed hidden until a restart (the publish filter froze
  "now" at module load).

## [Customer pages redesign] — 2026-11-30

UI/UX only — no schema, pricing, coupon, payment, auth or order logic changed.

### Changed
- **About:** rebuilt as a heritage story in the brand's own words — haldi hero with the
  makhana arch photo, indigo "The crunch that comes from Bihar" (pond → pop → kitchen with
  credited journal photos), philosophy quote + don't/believe lists, pantry bento, the six-step
  quality commitment + per-product preservative note, makhana rail. New Madhubani border motif.
- **Product page:** description opens on its first paragraph with "Read more"; "Why you'll
  love it" starts closed; selected size uses the indigo wash.
- **Cart:** struck MRP per line + "You save on MRP" (display-only optional `mrp` on cart
  items; server pricing unchanged), coupon pointer to checkout, cross-sell as a rail,
  generic suggestions only for an empty cart, new empty cart with real category shortcuts.
- **Sign-in:** brand photograph in the desktop panel; Madhubani border on phones.
- **Account dashboard:** shortcut tiles with the shopper's real counts.
- **Empty states:** warm panel (no white card) with an optional second action.

### Fixed
- Reviews said "Based on 1 review" beside "No reviews yet" — now "rating(s)" and
  "No written reviews yet"; the duplicate zero-state line is gone.
- Cart showed the same products in two rails.
- Contact showed the WhatsApp number unformatted.

## [Mobile shopping UX refinement] — 2026-11-30

Mobile-first usability pass on the Mithila identity. No schema, pricing, payment, order,
stock, coupon or Spin logic changed.

### Changed
- **Homepage:** a product appears in one section only (best sellers → offers → favourites,
  in admin order); with the brand hero on, the Hero Slider shows as an "In the spotlight"
  band instead of a second hero; Spin & Win follows Best sellers; "Picked for you" is a rail;
  tighter phone section rhythm + headings, indigo "View all".
- **Categories:** compact phone bento (lead tile side-by-side) with press feedback; new
  category pill rail (real photos) on `/products` and category pages below `lg`.
- **Header:** search button on product/cart/checkout pages (where the tab bar hides), via
  shared `lib/bottom-nav.ts`; cart badge sits on the icon.
- **Product page:** sticky price/Add/Buy now bar whenever the buy box is off-screen
  (including on arrival); phone breadcrumb drops the repeated product name.
- **Wishlist:** optimistic heart, theme colour, "View" toast action; Wishlist tab shows the
  saved count for signed-in shoppers (`toggleWishlist` returns the absolute count).
- **Toasts:** "View cart" on add-to-cart; size no longer repeated when in the name.
- **Search:** the AI restatement line shows only for sentence-like queries.

## [Mobile bottom navigation] — 2026-11-30

### Changed
- **Bottom tab bar (phones):** rice-paper surface with a hairline + soft shadow; the active
  tab gets an indigo capsule (haldi icon, indigo label), inactive tabs stay muted; subtle
  reduced-motion-gated transition, visible focus ring, no layout shift.

### Fixed
- Active tab now comes from one route mapping (`tabForPath`): Shop covers products,
  categories, new arrivals and offers; Account covers account and sign-in pages; the search
  overlay lights Search. A tapped tab lights immediately and yields to the real route on any
  navigation, so refresh, direct URLs and back/forward are always correct.

## [Mithila redesign] — 2026-11-30

A new storefront identity chosen from the measured colours of the product photos (mostly
saffron/turmeric): a cool deep indigo brand so the food stands out. Presentational only — no
schema, checkout, payment, auth, stock, coupon or Spin logic touched; admin and JNV untouched.

### Changed
- **Tokens (`[data-surface="shop"]`, + dark):** rice-paper white ground, indigo text/actions,
  haldi for attention, sindoor for savings (text only), leaf for reassurance, gold ornament only.
  New colours `brand-wash`, `haldi*`, `sindoor*`, `leaf*`; legacy `saffron*`/`coral*`/`sage*`
  aliased; warm-neutral `--tile` photo ground; `--radius` 0.5rem. All text pairs ≥4.5:1.
- **Type:** Newsreader dropped; Fraunces (opsz + SOFT, italics) is the shop heading face.
- **Homepage:** new indigo hero (haldi CTA, italic highlight, arch photo, two real best-sellers
  with prices) and a new category bento (`category-showcase.tsx`) using the brand-doc taglines.
- **Product cards:** white bordered card, haldi Bestseller chip, size pill, filled indigo Add.
- **Spin & Win entry:** rebuilt so the whole wheel shows in its halo; wheel rim/pointer/ink use
  the indigo `--spin-rim`.

### Fixed
- Spin entry wheel was cut off (and squeezed at 320px); hero clipped at 320px.

## [Website visual identity] — 2026-11-29

The approved Spin & Win palette extended across the customer storefront as colour roles
(not a game theme). Presentational only — no schema, checkout, payment, auth, stock,
coupon or Spin logic touched; admin and JNV untouched.

### Changed
- **Tokens (`[data-surface="shop"]`):** warm cream ground and deeper-cream sections; forest
  text/actions; saffron for attention (promo CTAs, eyebrows, progress, cart count); coral for
  savings/discounts; turquoise for icons and one section ground (legacy `--sage*` aliases it);
  gold for ornament only. New colours: `saffron*`, `coral*`, `teal*`. All text pairs ≥4.5:1.
- **Homepage:** favourites on a deeper-cream band, Why Nutriyet on a turquoise wash, turquoise
  trust icons, saffron category hover, a marigold beside the hero arch, saffron footer
  Subscribe and "Get coupon".
- **Sign-in/register:** brand panel uses the homepage positioning with a marigold and kachni
  rule; phones/tablets get the brand line above the form.
- **404:** the root not-found page now uses the storefront palette (was admin jade).
- AI assistant badges and taglines: emoji replaced with palette dots / plain text.

### Fixed
- Removed the site-wide "No artificial preservatives" claim and the "dry fruits, seeds" range
  description from the sign-in panel.

## [Spin & Win festive redesign] — 2026-11-29

Visual redesign of `/spin` and its homepage/offers entry. Presentation only — spin and
claim server actions, probabilities, discounts, limits, eligibility, coupons and
tracking unchanged. Details: `docs/growth.md` → Spin & Win → Presentation.

### Changed
- **Stage:** fixed cream festive surface (saffron, teal, coral, forest, gold) with a toran
  edge and marigold motif, replacing the deep-forest band.
- **Wheel:** forest rim with gold beads, upright counter-rotating labels, a pointer that
  ticks per segment, winner stays lit while the others wash out; no repeated tone
  across any seam.
- **Game:** saffron pressable Spin button; "how to play" steps (before the spin);
  result as a ticket with a saffron discount stub and the prize photo.
- **Entry band:** "A little fun. A little reward." with an unlabelled wheel illustration.

## [Responsive refinement] — 2026-11-29

Presentational refinement after the heritage redesign. No schema, checkout, payment,
auth or stock logic touched.

### Changed
- **Product photos:** new `ProductPhoto` — portrait 3:4 frame that fills only when the
  crop is background (measured per image), otherwise shows the whole photo. Used by
  cards, the product gallery (desktop frame kept exactly 3:4), cart lines, quick view
  and recently viewed.
- **Phone listings:** one product per row with a larger photo, price under the name and a
  full-width Add aligned to the photo.
- **Homepage:** best sellers show complete rows only (2×2 / 3×2 / 4×2); favourites became
  a rail with a side heading on desktop; rails fit whole cards; journal swipes on phones;
  hero promises hidden when the trust strip follows; phone page ~6,400px (was ~9,550).
- **Product page:** sticky bar with thumbnail and MRP, no repeated size.

### Fixed
- Doubled phone padding above the footer; "Bestseller" stamped on every rail card;
  duplicated size in the hero caption.

## [Storefront redesign — heritage/editorial] — 2026-11-27

Fifth storefront redesign, phased with screenshot approval per step: Mithila heritage
positioning from the brand docs, Newsreader serif, unboxed product surfaces, 2px corners.
Presentational except where noted. No schema change, no migration, no checkout,
payment, auth, stock or order logic touched. Details: `docs/cms.md` → Homepage Section
editor.

### Changed
- **Chrome:** Newsreader editorial serif on customer surfaces (Fraunces stays for
  admin/JNV, no longer preloaded on the storefront); full-width Shop mega-menu and drawer
  with live product counts; flat phone tab bar; quiet WhatsApp button (lg+); restyled
  search overlay; redesigned footer with the Mithila "kachni" ornament.
- **Homepage:** type-led arch hero with a real catalogue product photo (spotlight);
  `homeTop` banner + Spin & Win now sit below the hero; default section copy rewritten
  from the brand docs.
- **Product card:** borderless, outline "+ Add", size and rating on one line; phone
  catalog listings keep one product per row.
- **Product page:** frameless gallery (vertical thumbnails on desktop, counter on
  phones); unboxed buy box; details moved under the buy box as accordions; quieter
  assistant row; reviewer names shown as first name + initial.
- **Catalog and cart:** hairline cart rows + oat summary; `/categories` balanced grid.
- **Search overlay:** trending terms limited to ones matching catalogue vocabulary.
- **Admin:** the Testimonials editor sets the heading only (see below).

### Removed / claim safety
- Testimonials show genuine approved reviews only (4★+, hidden below 3); the stored
  sample quotes are no longer rendered.
- Unsupported default claims removed: "Lab Tested", "100% Natural", "No Artificial
  Preservatives" (trust strip → "Thoughtfully Processed"), "100% Authentic" (product
  page), health-goal combos.
- Categories with no active products are hidden from the homepage, `/categories` and
  menus (category counts are now active-products only).

### Fixed
- `/spin` overflowed by 24px at 320px (implicit grid track grew to the wheel SVG).

## [Admin media uploads overhaul] — 2026-11-22

Investigation of "upload does nothing / no message" across the admin. Details:
`docs/seo-pwa.md` → Cloudinary media & uploads. New tests: `lib/upload-rules.test.ts`,
`lib/admin/direct-upload.test.ts`, `lib/admin/upload-signature.test.ts` (+ updated
marketing-kit / response-parser tests). No schema change.

### Fixed
- **Silent saves:** media forms (banners, hero, stories, categories, blog, showcase,
  admins, appearance) blocked Save on an empty `required` image with no message, and a
  thrown server action (expired session, revoked permission, dropped connection) left the
  spinner running with no toast. Both now always explain what happened.
- **Save during upload:** Save stayed clickable mid-upload; it's now locked until uploads
  finish (`useUploadsInFlight`).
- **Hangs:** the video-duration check could wait forever on codecs the browser can't read
  (HEVC `.mov`); uploads had no stall timeout. Both are bounded now.
- **Transparency:** large PNG/WebP were re-encoded as JPEG (transparent areas turned
  black); they now become WebP.
- **Marketing kit:** images/PDFs 10–25 MB passed the 25 MB check, then failed at
  Cloudinary's 10 MB cap; videos were capped at 25 MB.
- **Errors:** Cloudinary/session/network failures now show specific messages, not
  "Upload failed" or raw HTTP codes.

### Changed
- Limits: images 15 MB (JPG/PNG/WebP, compressed in-browser to ≤2560px; was 25 MB raw /
  1600px), as-is images (GIF/SVG/AVIF) 10 MB, videos 100 MB, marketing kit 10 MB
  images/PDF + 100 MB video. Files >20 MB upload in resumable 6 MB chunks, with
  auto-retry and Cancel; inline error + Retry; requirements hint under every field.
- Signature endpoint re-checks the admin in the DB, returns 401 vs 403, and signs
  `allowed_formats` per media kind (Cloudinary validates the bytes).
- Removed the unused server-buffered `app/api/admin/upload` route (couldn't accept
  >4.5 MB on Vercel).

## [Admin + site security audit] — 2026-10-29

Audit of admin RBAC, payments/refunds, returns, auth and redirects. New tests:
`lib/returns.test.ts`, `lib/returns.int.test.ts` (real-DB concurrency),
`lib/razorpay.test.ts`, `lib/utils.test.ts`, `lib/db-url.test.ts`,
`lib/marketing/click-destination.test.ts`. No schema change.

### Fixed
- **Refunds:** concurrent `processRefund` calls on one return (double-submit,
  bulk + single, two admins) each refunded via Razorpay and restocked. The refund
  is now claimed atomically (`refundStatus` → PROCESSING) before money moves.
- **Payments:** with Razorpay keys missing on a Vercel deployment, checkout fell
  back to the mock flow (orders marked PAID, no money) and refunds returned fake
  ids. Both now refuse on Vercel unless `ALLOW_MOCK_CHECKOUT=1`.
- **Auth:** Google sign-in could auto-link into an account whose email was never
  verified (pre-account-takeover). Linking now requires a verified email or an
  existing Google link; `/login?error=` now shows a message.
- **Open redirects:** `/api/marketing/click/[id]?to=` accepted any URL; `/ref/[code]`
  and `safeRedirectPath` could be bypassed with tab/newline characters.
- **Returns:** customer proof URLs weren't restricted to our Cloudinary (any
  `javascript:`/tracking URL was stored and rendered as a link in the admin).
- Public `ensureWelcomeCoupon` endpoint could recreate a deleted welcome coupon;
  `revealWelcomeCoupon` / `recordStoryView` were unthrottled.
- `DATABASE_URL` is normalized (pasted quotes / prefix) before Prisma sees it.
- Coupon expiry must follow its start date; AI recos no longer show "100% off"
  for a ₹0 discount price.

## [Affiliate program audit] — 2026-10-19

End-to-end audit of registration → attribution → commission → refunds →
payouts, with a real-DB integration suite (`lib/affiliate/lifecycle.int.test.ts`,
18 scenarios) + unit tests (`lib/affiliate/rules.test.ts`). No schema change.

### Fixed
- **Payouts:** a REJECTED (or never-approved) payout could be marked paid —
  double payment, since rejection had already returned its commissions to the
  balance. Mark-paid now requires APPROVED/PROCESSING + a transfer reference,
  re-derives the amount from still-valid commissions and flips only those to PAID.
- **Payouts:** concurrent payout requests could create two payouts sharing
  commissions; the amount was computed outside the transaction. Now claim-then-size
  in one transaction.
- **Refunds:** refunded returns never touched the commission (partial returns kept
  full commission; whole-order returns left it pending forever). New
  `syncCommissionWithRefunds`, called from `processRefund`.
- **Maturation:** commissions became payable while a return was still open; a
  concurrent cancel could be flipped back to APPROVED.
- **Voids:** a commission cancelled inside an open payout stayed in its total.
- **Attribution:** the admin's "cookie days" setting was ignored (hard-coded 30);
  now enforced server-side via `nut_ref_at`.
- **Security:** `/ref/[code]?to=//evil.example` was an open redirect.
- **Eligibility:** an affiliate suspended between checkout and payment confirmation
  still earned; payout details could be saved blank (UPI with no UPI ID).
- **Admin review:** status changes weren't guarded (re-approve, reject an active
  partner, bulk-suspend pending applicants); approving a returning partner left
  their coupon deactivated; rejecting left it active.
- **Dashboards:** abandoned / failed-payment checkouts counted as referred orders and
  inflated conversion; "revenue" included refunded orders and shipping. All counts now
  derive from non-cancelled commissions.
- Apply form silently ignored submit when the terms box was unticked.

### Changed
- Affiliate dashboard: earnings first (pending / ready / in payout / paid),
  plain-language commission state per order, live program terms, payout confirm
  dialog + in-progress state, payout references in history.
- Admin: payouts filter + approve → mark-paid flow with destination, reference and
  confirmation; affiliate detail shows payouts and heuristic review flags;
  commission rows link to their order.
- Refunds after a commission was paid are flagged ("Refunded after payout" filter +
  review flag) — never auto-deducted. Suspended affiliates see the earned balance they
  keep. Commission base/policy documented in `docs/affiliates.md`.
- Suspension puts an open payout on hold — approve/mark-paid need a recorded override
  reason; every payout decision is written to an attributed audit trail (`Payout.notes`).
- **Marketing-kit uploads** now go browser → Cloudinary with a signed, folder- and
  format-pinned upload, then a server-side size/format check (was proxied through the
  serverless function, so files over ~4.5 MB failed on Vercel despite a "25 MB" limit).

## [Storefront de-templating pass] — 2026-10-05 → 2026-10-07

A presentational-only pass to make the storefront read as an editorial
Indian brand rather than an AI/app template. No data, pricing, auth,
payment, admin, CMS or JNV logic touched.

### Changed
- **Navigation** (`27ebfa7`, `7c0385d`): drawer + desktop nav de-boxed
  (left-accent / underline active states, grouped drawer); mobile bottom
  nav is five equal tabs (Home/Shop/Search/Account/Cart) — the floating AI
  button is gone, AI stays reachable from search; category chips unfilled.
- **Typography** (`06b1247`…`e803704`, `2341b6d`): every storefront h1–h3
  uses Fraunces `font-heading font-semibold tracking-tight`; no `font-bold`
  left in `app/(storefront)` / `app/(account)`.
- **Decoration** (`c8993ff`, `445c4b9`): the icon-in-tinted-circle pattern
  (~13 components incl. /affiliate, /b2b) → bare icon + gold hairline; AI
  banner glow/watermark and auth + survey gradient-orb backgrounds removed.
- **Elevation** (`621f48f`): ad-hoc `shadow-sm/md/lg` moved onto
  `shadow-elev-1/2/3`; hero-slider CTA renders through the shared Button.

### Added
- Branded 404 (`0d07fa6`): `app/(storefront)/not-found.tsx` (inside header
  and footer) + `app/not-found.tsx` (unmatched URLs, real 404 + noindex).

### Fixed
- `hover:`/`group-hover:`/`focus-visible:`/`max-sm:`/`md:` variants of
  `shadow-elev-*` compiled to nothing (26 usages) — the elevations are
  unlayered classes Tailwind can't generate variants for; the used variants
  are now spelled out in `globals.css` (`621f48f`).
- Primary Buttons and elevated controls showed no keyboard focus ring: the
  unlayered `.btn-solid` / `.shadow-elev-*` box-shadow erased `ring-*`. Ring
  vars are now composed back in under `:focus-visible` (`621f48f`).
- Product-rail arrows overran the viewport by 4px between md and xl
  (`5b0c30b`).

### Verified
- typecheck / lint / 24 unit tests / production build; shared First-Load
  JS unchanged at 103 kB.
- 24 routes × 14 widths (320–1920) with real mobile emulation: 0 horizontal
  overflow. Keyboard pass over 125 focusable elements: all show a focus
  indicator.

## [JNV Code Studio] — 2026-07-24

A brand-new learning module at `/jnv/code-studio`, additive alongside the
Notes Portal (untouched). Students write and run HTML, CSS, JavaScript and
Python entirely in the browser — no server-side project storage at all. See
`docs/jnv-smart-class.md` for the full reference.

### Added
- **In-browser editor**: CodeMirror 6, syntax highlighting/autocomplete/
  bracket-matching, light/dark theme, adjustable font size, per-file undo
  history (each file tab remounts the editor on switch so undo can't bleed
  across files).
- **Live preview**: HTML/CSS/JS combine into one sandboxed iframe (no
  `allow-same-origin` — fully isolated origin) with a console bridge
  forwarding `console.log`/errors to an in-studio Console panel.
- **Python execution**: Pyodide (WebAssembly CPython) loaded lazily from a
  CDN only on first Run — never bundled, never executed server-side.
- **13 starter projects** across the 4 languages (Portfolio/Resume/School
  Website, Cards/Responsive Layout/Animations, Calculator/Todo/Quiz/
  Stopwatch/Weather, and 5 Python projects), plus a Blank Project option per
  language.
- **AI Coding Mentor**: a third distinct AI persona (alongside Nutri and
  Byte) — explains code, gives hints, finds bugs, suggests next steps.
  Session-only by design: code/console context is sent fresh per request and
  never persisted server-side; the chat itself lives in React state only, so
  it's gone when the tab closes.
- **Zero server storage, by design**: all project drafts, editor
  preferences, and the last-opened project live in `localStorage` only —
  no new Prisma models, no upload endpoint. Clearing browser storage or
  switching devices starts fresh, intentionally.

### Not yet verified
- No live browser click-through — verified via typecheck/lint/build, curl
  smoke tests, and a real streamed response from the AI Mentor against a
  live Groq key. CodeMirror mounting, the preview iframe, Pyodide execution,
  and localStorage persistence across a reload still need a real
  click-through pass. See `docs/jnv-smart-class.md`.

## [JNV Smart Classroom Platform] — 2026-07-21

Transformed the JNV portal from a plain file-management UI into a premium
smart-classroom experience, without a from-scratch redesign. See
`docs/jnv-smart-class.md` for the full module reference.

### Added
- **Wide-screen layout**: shared container/grid primitives (`lib/jnv/ui.ts`)
  and a new `3xl` (1920px) breakpoint so class/folder/resource grids use
  real width on smart boards/4K panels instead of capping at `max-w-7xl`.
- **Classroom Presentation Mode**: hide-chrome + full-width + root-font-size
  scaling toggle, laser pointer, projector-friendly Dark Stage, F/Esc
  keyboard shortcuts, Next/Prev/Jump-to-chapter resource navigation.
- **Premium resource viewer**: video theatre mode + resume-from-last-
  position, image zoom/pan, PDF/PPT embed tuning, a graceful fallback
  banner when a file host blocks delivery instead of a silently broken
  preview.
- **Byte**: a dedicated Computer Science teaching AI for Classes 6–10,
  fully isolated from the storefront's Nutri assistant — resource-aware
  (real extracted PDF text server-side, Redis-cached), styled and behaving
  like a real messaging app (non-blocking input, queued sends, bubbles with
  ticks/timestamps).
- **Teacher AI Toolkit** (`/admin/jnv/ai-toolkit`): generate 18 content
  types (lesson plans, question papers, worksheets, Bloom's-taxonomy
  questions, ...) from a topic, editable before copy/.txt/PDF export.
- **Student experience**: "Most downloaded"/"Recently added" rails,
  subject-wise navigation, route-specific loading skeletons, a module-wide
  `error.tsx` boundary (previously any unhandled error had no branded
  fallback anywhere in the app).
- **Accessibility**: fixed a systemic light-mode text-contrast issue below
  WCAG AA across the module, added missing accessible names, 44px touch
  targets on key controls.
- **Security**: closed an SSRF gap — two new server-side fetches of
  admin-supplied `fileUrl` (PDF extraction, delivery health check) now
  verify the URL is actually on our Cloudinary account
  (`lib/cloudinary.ts#isTrustedCloudinaryUrl`) before fetching, enforced
  both at the DB boundary and at each call site.
- Two new indexes (`classLevel, createdAt` / `classLevel, downloadCount`)
  for the new highlights query.

### Found, not fixed in code
- All PDF resources currently 401 on delivery — confirmed empirically to be
  a Cloudinary account security setting ("Restricted media types"), not
  fixable from the application; the app degrades gracefully in the
  meantime. See `docs/jnv-smart-class.md`.

## [JNV Smart Class Portal] — 2026-07-20

A fully isolated education mini-platform living inside the same app, unrelated
to commerce. See `docs/jnv-smart-class.md` for the module reference.

### Added
- **Schema** (migration `jnv_smart_class`, additive): `JnvFolder` (self-
  relation, unlimited nesting, `classLevel` denormalized onto every node),
  `JnvResource` (notes/slides/PDFs/images/audio/video/zip, `isAssignment` +
  `dueAt` instead of a separate model), `JnvAnnouncement` (class-scoped or
  school-wide, pinnable).
- **Admin** (`jnv` RBAC key, `/admin/jnv`): dashboard (counts, storage used,
  recent uploads, per-class summary), class/folder browser with create/
  rename/delete folders and an upload dialog (reuses the existing signed
  direct-to-Cloudinary pipeline), announcements manager.
- **Public student portal** (`/jnv`, no nav/footer/sitemap/robots entry,
  `noindex,nofollow`, own blue/emerald layout — zero Nutriyet branding):
  class picker → nested folder browser → resource viewer with embedded
  PDF/Office/image/video/audio previews, download (Cloudinary
  `fl_attachment`, count tracked + rate-limited), open/fullscreen/print/
  share, global search (class/subject/filename/keyword/teacher), and
  localStorage-based Favorites + Continue Learning (no student login).
- Verified: typecheck/lint/build green (shared First-Load JS unchanged,
  103 kB); DB round-trip smoke passed; dev-server route + branding-isolation
  smoke passed. Fixed a same-segment metadata quirk where `/jnv`'s own
  `page.tsx` fell through to the root layout's "| Nutriyet" title/OG
  template.

## [Competitor Intelligence fixes] — 2026-07-12

### Fixed
- **Daily content ideas silently never generated in production.** The ideas
  prompt (~26 scored candidates) exceeded Groq's default 4096-token output cap,
  so the JSON array arrived truncated (`finish_reason: length`), the strict
  parser rejected it, and the keyless seed fallback exhausted after day one —
  every cron run burned ~4.5k tokens and produced `ideas: 0`. Now: the ideas
  call requests up to 8192 output tokens, `parseJsonBlock` tolerates code
  fences/preamble and salvages a truncated array back to its last complete
  element, and the idea repeat-avoidance window is scoped to the last 14 days
  so the fallback seed pool can rotate instead of starving forever.

## [Competitor Intelligence] — 2026-07-10

Market research inside the AI Marketing hub: learn from the market, never copy.

### Added
- **Schema** (migration `competitor_intelligence`, additive): `Competitor`,
  `CompetitorSignal`, `IntelligenceReport`, `ContentIdea` + enums and a
  `StoreSetting.intelligence` JSON blob (runHour, refresh days, ideas/batch,
  min idea score).
- **Watchlist**: 9 default Indian healthy-snacking competitors (The Whole Truth,
  Yoga Bar, Slurrp Farm, Open Secret, Farmley, Happilo, Tata Soulfull, RiteBite
  Max Protein, True Elements) seeded idempotently; add/edit/pause/prioritize/
  delete from the admin. Signals are admin-recorded observations of *public*
  content only — own words, no scraping, no stored creatives.
- **Engine** (`lib/intelligence/`): cached idempotent cycle — per-competitor
  style profiles (posting patterns, pillars, hook/CTA styles, hashtags, learnable
  takeaways), weekly + monthly market-trend reports (topics, ingredients, health
  concerns, categories, seasonal + festival opportunities, top themes), weekly
  content-gap report (white space + recommended campaigns), and a daily batch of
  original content ideas scored 0–100 on 7 dimensions (originality, brand voice,
  educational, trust, share, save, SEO). Anti-copy rules are hard-coded into
  every prompt; keyless fallbacks throughout.
- **Admin** `/admin/social/intelligence` (Intelligence tab): dashboard with trend
  heatmap + engagement comparison, competitor manager with signal recorder,
  ideas board with score breakdown and one-click "Use" → generates a fresh,
  original draft into the AI Marketing queue.
- **Cron**: `/api/cron/intelligence` (CRON_SECRET-guarded), triggered from the
  existing every-30-min GitHub Actions workflow; all generation is cached per
  period/day so repeat fires are near-free.

## [AI Marketing Automation Hub] — 2026-07-08

AI-generated, auto-published social content (Instagram-first) from the catalog.

### Added
- **Schema** (migration `social_automation`, additive): `SocialPost`,
  `SocialCampaign`, `SocialTemplate`, `SocialAccount` + enums
  (`SocialPlatform`/`SocialPostStatus`/`SocialContentPillar`/`SocialDaypart`/
  `SocialPublishMode`) and a `StoreSetting.social` JSON blob.
- **Content engine** (`lib/social/`): client-safe 4-week content-strategy catalog
  (Product Knowledge / Healthy Snacking → … → Customer Stories) with angle
  rotation; `generateSocialPost` (keyless fallback, `generateText` + defensive
  parse, no invented health claims + banned-word stripper, uniqueness via recent
  hook/hashtag injection + `contentHash`); best-image / carousel picker.
- **Automation**: IST-aware, idempotent planner; atomic-claim publisher; Instagram
  Graph API adapter (single + carousel, keyless mock publish); cron endpoint
  `/api/cron/social` (CRON_SECRET-guarded) driven by a free GitHub Actions
  every-30-min workflow (laptop-independent).
- **Admin** `/admin/social` (`social` RBAC key): Dashboard, Calendar, Queue,
  Scheduled, Published, Failed, Campaign Manager, Analytics, Templates, Automation
  Settings — full `AdminResult` action set with generate/plan/run-cycle,
  approve/schedule/publish-now/regenerate/edit/delete (+ bulk).
- **Env**: `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_BUSINESS_ID`,
  `INSTAGRAM_API_VERSION`, `CRON_SECRET`; `isConfigured.instagram()` keyless gate.
- **Docs**: `docs/social-automation.md`; DEPLOYMENT env/secret checklist.

## [Admin Experience & Variant Media] — 2026-07-07

Premium variant management end to end + admin productivity sweep (A1–A8).

### Added
- **Schema** (migration `variant_media`, additive): `ProductVariant.images[]`
  (ordered, first = cover), `description`, `barcode`, `badge`,
  `nutritionImageUrl` — all optional; the storefront falls back to the
  product-level gallery/description, so existing products render unchanged.
- **Admin variant editor**: collapsible "Media & details" panel per variant —
  photo upload with grip-handle drag-reorder + make-cover, description with
  fallback placeholder, SKU/barcode/badge (suggestion datalist), nutrition
  image. One-click **duplicate variant** on every card.
- **PDP instant variant switching**: shared `VariantSelectionProvider` — the
  purchase panel drives selection; gallery (keyed blur-up crossfade, lightbox
  included), description tab, nutrition image, gold badge and SKU line follow
  instantly, no reload. Cart lines use the selected variant's cover image.
- **MultiImageDrop**: drag & drop / browse up to 10 images at once, client
  compression, direct signed Cloudinary uploads with batch progress; wired
  into product Images and variant photo panels (hidden when keyless).
- **One-click Duplicate product** (row menu): full copy incl. variant media
  as an unpublished draft with a unique `-copy` slug; SKUs left blank.
- **Order row quick actions**: "Mark as ‹next stage›" (ORDER_FLOW progression
  via `transitionOrderStatus`) + per-row Invoice PDF download.
- **Dashboard**: low-stock rows and a Restock link now open inventory.

## [Auth Redesign] — Phone-OTP-first login + profile completion — 2026-07-06

Mobile-number + OTP is now the primary sign-in (Flipkart/Zepto-style); email +
Google remain as a full alternate panel. Existing backend (NextAuth v5 JWT,
Google, credentials, user DB) reused — phone auth is a second Credentials
provider, not a rebuild.

### Added
- **Schema** (migration `phone_auth_profile`): `User.phone` unique (legacy
  values normalized to `+91…` + deduped in-migration), `phoneVerified`,
  `gender` enum, `dob`.
- **OTP backend**: `lib/otp.ts` (crypto 6-digit codes, sha256-hashed in
  `VerificationToken`, 5-min TTL, one active code per phone) + MSG91 delivery
  (`MSG91_AUTH_KEY`/`MSG91_TEMPLATE_ID`, `isConfigured.msg91`). Keyless: dev
  logs/toasts the code; production hides phone login entirely.
- **`phone-otp` NextAuth Credentials provider**: verifies the code, links by
  verified phone or silently auto-creates an account (placeholder email via
  `lib/phone-account.ts`) — no name/email/password asked at first login.
  Rate-limited per phone + per IP (`limiters.auth`).
- **Login UI** (`components/auth/auth-shell.tsx`): phone → OTP → in, as
  client-side view switches; `OtpInput` (6 boxes, auto-advance, paste, SMS
  autofill, countdown + resend, change number); "Continue with Email" premium
  panel hosting the existing LoginForm + Google button.
- **Profile completion** (`/account`): avatar upload (direct-to-Cloudinary via
  user-scoped `/api/account/avatar-signature`), gender chips + DOB, email
  change (uniqueness + re-verification), set/change password (current-password
  check when one exists), phone add/change with inline OTP verify.

### Notes
- New auth surfaces reuse the `btn-rich`/`shadow-elev-*` premium language;
  keyless-parity: production without MSG91 keys shows the classic email-first
  card unchanged.
- Verified: typecheck/lint/build (shared First-Load 103 kB unchanged), DB
  smoke (unique phone, OTP token round-trip, account create/link), login
  screenshots at 390/1280.

## [CMS Phase 4] — Homepage Section Builder — 2026-06-25

Admins can show/hide and drag-reorder homepage sections from `/admin/homepage`.
Strictly additive: each existing section's markup is unchanged — only order and
visibility are admin-controlled, and the homepage is identical until customized.

### Added
- **Schema** (additive migration `home_sections`): `HomeSection` model (key unique,
  enabled, sortOrder). Registry in `lib/home-sections.ts` (10 sections in current order).
- **Backend**: `getHomeSectionOrder()` (`lib/queries/home.ts`) merges admin config with
  the registry (saved order first, new keys appended; all-enabled default).
  `lib/actions/admin/home-sections.ts`: `ensureHomeSections`, `toggleHomeSection`,
  `reorderHomeSections` (`requirePermission("appearance")`).
- **Homepage** (`app/(storefront)/page.tsx`) refactored to a keyed section map rendered
  in the configured order; sections with unmet data conditions (no featured/hero slides/
  logged-out) stay hidden automatically.
- **Admin** `/admin/homepage` (gated by `appearance`): `home-sections-manager.tsx` with
  native HTML5 drag-and-drop reorder + show/hide switches. New nav item.

### Notes
- Reuses the native-DnD + `reorder(keys[])` pattern; no new dependencies.
- Verified live: homepage identical by default; hiding a section removes it; reorder
  changes the layout; restored to default after testing. Typecheck/lint/build green (52 routes).

## [CMS Phase 3] — Appearance & Website Settings — 2026-06-25

Admins can now manage the storefront's branding, theme, announcement bar, contact
details and SEO defaults without code, from `/admin/appearance`. Additive; every value
falls back to `config/site.ts`.

### Added
- **Schema** (additive migration `appearance_settings`): extended `StoreSetting` with
  siteName, tagline, logo, logoDark, favicon, primaryColor, secondaryColor,
  announcement(+active+link), whatsapp, businessHours, mapsEmbedUrl, metaTitle,
  metaDescription, ogImage.
- **Admin** `/admin/appearance` (gated by `appearance` permission): `appearance-form.tsx`
  with Branding / Theme / Announcement / Contact / Social / SEO sections, color pickers,
  and `ImageUploadField` for logo/dark-logo/favicon/OG. `updateStoreSettings` now uses
  `requirePermission("appearance")`. New nav item; `/admin/settings` links here (the old
  inline store form was removed).
- **Storefront wiring**: `AnnouncementBar` (top promo bar) + floating `WhatsAppButton`;
  admin **theme colors** injected as `--primary`/`--secondary` CSS-var overrides; uploaded
  **logo** in header + footer; **business hours/address** in the footer; and **SEO defaults
  + favicon** wired into the root layout's `generateMetadata()` (config fallback).

### Notes
- `getStoreSettings()` extended with config fallbacks; no new dependencies.
- Verified live: setting announcement/color/WhatsApp/hours/meta-title reflects on the
  storefront; super admin + appearance sub-admin can manage it; other-section access still
  blocked. Test values reset afterward. Typecheck/lint/build green (51 routes).

## [CMS Phase 2] — Product page UX redesign + mobile — 2026-06-25

Premium, mobile-first redesign of the product detail purchase experience.
Frontend-only; no schema or API changes.

### Changed
- **`components/storefront/product-purchase.tsx`** redesigned: clearer price block with
  savings ("You save ₹X") and tax note; nutrition **highlight chips**; larger
  **variant pills** (≥52px) showing per-variant price + sold-out state; bigger
  **quantity stepper** (44px targets); stronger **button hierarchy** (Buy now primary,
  Add to cart secondary, icon wishlist); **delivery estimate** (date-fns, 3–5 days);
  **free-shipping** progress (reuses `FREE_SHIPPING_THRESHOLD`); a row of **trust badges**;
  and a **sticky mobile add-to-cart bar** that appears (via IntersectionObserver) once the
  inline CTAs scroll off-screen, with safe-area inset padding.
- **`components/storefront/product-reviews.tsx`**: added a **rating-distribution** bar
  chart, a **Verified** buyer badge, roomier cards, and a nicer empty state.
- **Product page** (`app/(storefront)/products/[slug]/page.tsx`): passes top-3 nutrition
  facts as highlights and adds mobile bottom padding so the sticky bar never overlaps content.

### Notes
- No new dependencies (reuses `date-fns`, `lib/shipping.ts`, `lib/format.ts`, existing UI).
- Verified: all new elements render; existing tabs/nutrition/related/JSON-LD intact; no
  regressions on other pages. Typecheck/lint/build green.

## [CMS Phase 1] — Homepage Hero Slider Manager — 2026-06-25

First phase of the WordPress-style CMS: admins can manage the homepage hero slider
without code. Delivered additively (no rewrites; slider renders only when active
slides exist).

### Added
- **Schema** (additive migration `hero_slides`): `HeroSlide` model (title/subtitle/
  description, desktop + mobile image, CTA text/url, product or category link, overlay,
  button color, text alignment, sort order, active, publish/expiry schedule) with
  `product`/`category` relations.
- **RBAC**: new `"appearance"` permission key (`lib/permissions.ts`) covering CMS sections.
- **Backend**: `lib/validations/admin.ts#heroSlideSchema`; `lib/actions/admin/hero.ts`
  (save/toggle/duplicate/delete/reorder, all `requirePermission("appearance")`);
  `lib/queries/home.ts` (`getActiveHeroSlides` with schedule window + `heroSlideHref`).
- **Admin** (`/admin/hero`, guarded by `appearance`): `hero-slider-manager.tsx` —
  native HTML5 **drag-and-drop reordering**, add/edit dialog (reusing `ImageUploadField`
  ×2, product/category selects, overlay slider, alignment + button-color, schedule),
  **duplicate**, publish/unpublish toggle, and a **live preview** modal. New nav item.
- **Storefront**: premium responsive `hero-slider.tsx` (art-directed desktop/mobile
  images via `<picture>` + `cldUrl`, overlay, alignment, CTA, autoplay with hover/tab
  pause + reduced-motion, dots + arrows + swipe), rendered right after Stories.

### Notes
- No new dependencies (native DnD; reused embla-era patterns, Cloudinary, RBAC).
- Verified: slide renders after Stories; unpublish hides it; super admin manages it;
  a sub-admin without `appearance` is blocked (307). Typecheck/lint/build green (50 routes).
- Remaining CMS phases (product-page UX, appearance/settings, section builder, banners,
  navigation, footer, media library, content) are the agreed backlog.

## [Admin RBAC] — Sub-admins, permissions & store settings — 2026-06-25

### Added
- **Roles**: `SUPER_ADMIN` (main admin) added to the `Role` enum; the bootstrap admin
  is promoted to it. Sub-admins use role `ADMIN` with a `User.permissions` array.
- **Schema** (additive migration `admin_rbac`): `Role.SUPER_ADMIN`; `User.permissions`,
  `contactEmail`, `address`, `isActive`; new `StoreSetting` singleton.
- **RBAC core**: `lib/permissions.ts` (section keys + `hasPermission`),
  `lib/auth.ts` (`getAdminUser` DB-fresh context, `isSuperAdmin`, `requireSuperAdmin`,
  `requirePermission`; `requireAdmin`/`isAdmin` now accept both admin roles),
  `lib/admin-guard.ts` (`guardSection` page redirect). Middleware allows both admin roles.
- **Admin management** (`/admin/admins`, SUPER_ADMIN only): create/edit/activate/delete
  sub-admins with per-section permission checkboxes, phone, contact email, address and
  optional photo. Safety guards (no self-delete/deactivate, no super-admin delete, unique
  email, deactivated admins can't sign in).
- **Self-service**: any admin can change their own login email + password from
  `/admin/settings`.
- **Editable store settings**: SUPER_ADMIN edits support email/phone, address, socials and
  an announcement (`StoreSetting`); the storefront footer now reads them with a config
  fallback (`lib/queries/settings.ts`).
- **Permission-aware UI**: admin nav filters by permissions; every admin section page is
  guarded; section server actions now require the matching permission; the dashboard only
  renders widgets the admin may see.

### Notes
- Authorization is layered and **DB-fresh** so a stale JWT can't grant access.
- Verified end-to-end: super admin full access; a products+stories sub-admin is allowed
  into those sections only, blocked (307) elsewhere, and sees a restricted dashboard.
- Quality gates: typecheck, ESLint, production build (49 routes) — all green.

## [M6] — SEO, PWA, Analytics, Notifications, Deploy — 2026-06-25

### Added
- **SEO**: dynamic `app/sitemap.ts` (static pages + active products + categories) and
  `app/robots.ts` (disallows private/transactional areas, links the sitemap).
  Structured data helpers in `lib/seo.ts` — Organization + WebSite (with SearchAction)
  in the root layout, BreadcrumbList on product and category pages (Product JSON-LD
  already existed).
- **Generated images** via `next/og`: `app/icon.tsx`, `app/apple-icon.tsx`,
  `app/opengraph-image.tsx` (brand-green). `siteConfig.ogImage` now points at the
  generated OG route.
- **PWA**: `app/manifest.ts`, a conservative service worker (`public/sw.js` —
  network-first navigations with an `/offline` fallback, cache-first static assets,
  never intercepts api/admin/account/checkout/auth), a production-only registrar
  (`components/service-worker-register.tsx`), and `app/offline/page.tsx`.
- **Analytics**: `components/analytics.tsx` — injects a Plausible/Umami-style script
  only when `NEXT_PUBLIC_ANALYTICS_SRC` + `_DOMAIN` are set; renders nothing otherwise.
- **Order notifications**: `orderStatusEmail` (shipped/delivered/cancelled/refunded)
  sent from the admin `updateOrderStatus` action (best-effort, reuses Resend infra).
- **Hardening**: `/api/ai/chat` rate-limited via the existing `limiters.ai` (Upstash,
  fail-open; 429 + friendly message when exceeded). The chat client renders
  `X-AI-Fallback` responses inline.
- **`DEPLOYMENT.md`**: Vercel + Neon + integration setup + production hardening checklist.

### Notes
- Icons/OG need no binary assets (generated at the edge). SW registers in production
  only. Quality gates: typecheck, ESLint, production build (48 routes), runtime smoke
  (SEO/PWA endpoints, structured data, AI streaming, rate-limit no-op) — all green.

## [M5] — Stories Viewer + Cloudinary Uploads — 2026-06-25

### Added
- **Immersive stories viewer** (`components/storefront/stories-viewer.tsx`):
  full-screen overlay with segmented progress bars, auto-advance (images 5 s, video
  on end), tap zones + keyboard navigation, product CTA, pause when the tab is hidden,
  and body scroll lock. The storefront stories rail now opens it instead of linking out.
- **Story view tracking** (`lib/actions/stories.ts#recordStoryView`) — increments
  `Story.viewCount` and logs a `StoryView`.
- **Real Cloudinary uploads** in admin: `lib/actions/admin/upload.ts` (signed,
  server-side via the existing `uploadImage`) + `components/admin/image-upload-field.tsx`
  (file upload when Cloudinary is configured, pasted-URL fallback otherwise). Wired
  into product, category and story admin forms.
- **Image optimization** (`lib/cld.ts#cldUrl`): injects `f_auto,q_auto` (+ optional
  resize) into Cloudinary URLs; a no-op for other hosts.

### Changed
- `next.config.ts` server-action body limit raised to 12 MB (image data URIs).
- Replaced plain URL inputs with the upload field for product images, the category
  image and story cover/media across the admin forms.

### Notes
- Cloudinary detected as **configured** in this environment — uploads are live.
- Quality gates: typecheck, ESLint, production build (36 routes), runtime smoke — green.

## [M4] — AI (Groq) — 2026-06-25

### Added
- **Provider-agnostic AI layer** under `lib/ai/`: `provider.ts` (adapter registry —
  add OpenAI/Anthropic/Gemini later without caller changes), `settings.ts` (DB
  settings + usage metering), `retrieval.ts` (RAG seam returning `ContextChunk[]`),
  `prompts.ts`, `chat.ts` (orchestration), `search.ts`, `recommendations.ts`,
  `history.ts`.
- **Streaming AI chat** (`/assistant` + `app/api/ai/chat/route.ts`) using
  `streamText().toTextStreamResponse()`, consumed by `components/storefront/ai-chat.tsx`
  via `fetch`/`ReadableStream`. Grounded in catalog context.
- **Per-product assistant** on product pages (`product-ai-assistant.tsx`), grounded
  in the specific product (benefits, nutrition, storage, who-should-avoid, …).
- **Natural-language product search** on `/search`: extracts structured filters
  (category/price/sort) and runs a progressive catalog query; keyword fallback.
- **Recommendations**: personalized (wishlist + order category affinity) on home/cart,
  similar products on product pages, and a localStorage **recently-viewed** strip.
- **Chat history** for logged-in users (`AIChat`/`AIMessage`) with a transcript view
  at `/account/ai-history/[id]`; **admin usage metering** shown on `/admin/ai-settings`.

### Notes
- AI features **degrade gracefully** with no `GROQ_API_KEY` (friendly fallback,
  `X-AI-Fallback: 1`); verified with and without a key.
- Uses `generateText` + JSON parse (not `generateObject`) because Groq
  `llama-3.3-70b-versatile` doesn't support the `json_schema` response format.
- Quality gates: typecheck, ESLint, production build (36 routes), live + no-key
  runtime tests — all green.

## [M3] — Admin Panel — 2026-06-25

### Added
- **Admin shell** at `/admin`, gated by middleware **and** the layout (ADMIN only):
  responsive sidebar with a mobile sheet, top bar with theme toggle / view-store /
  sign-out (`app/admin/layout.tsx`, `components/admin/admin-nav.tsx`).
- **Dashboard** with KPI cards (revenue, orders, customers, products), recent orders,
  low-stock list and top products (`app/admin/page.tsx`, `lib/queries/admin.ts`).
- **Order management:** list with status filter, search and pagination; detail view;
  status transitions with payment side-effects and automatic restock on cancel/refund
  (`app/admin/orders/*`, `lib/actions/admin/orders.ts`).
- **Product CRUD:** list with search; create/edit form using React Hook Form field
  arrays for variants, images (by URL) and nutrition facts; publish/feature toggles;
  delete (`app/admin/products/*`, `components/admin/product-form.tsx`,
  `lib/actions/admin/products.ts`).
- **Inventory** quick-edit page (per-variant stock, low-stock filter).
- **Categories, Coupons, Stories** management (CRUD + toggles) with manager components.
- **Customers** list (orders + lifetime spend) and detail (orders, addresses).
- **AI Settings** form editing the `AISetting` singleton; **Site Settings** integration
  status page.
- Shared admin plumbing: `lib/validations/admin.ts` (Zod), `AdminResult` type,
  `requireAdmin()` in `lib/auth.ts`.

### Notes
- Money entered in rupees in the UI, stored/validated as paise on the server.
- Product edits preserve variant/image ids; deleting a category with products or a
  used coupon is blocked (coupon is deactivated instead).
- Quality gates: typecheck, ESLint, production build (35 routes), and an authenticated
  admin smoke test against live Neon data — all green.

## [M2] — Cart → Checkout → Razorpay → Orders — 2026-06-25

### Added
- Server-authoritative checkout: re-pricing + stock validation (`lib/orders.ts`),
  coupon validation (`lib/coupons.ts`), shared shipping rules (`lib/shipping.ts`).
- `createOrder` / `verifyPayment` / `applyCoupon` actions with **Razorpay live flow**
  and a **keyless mock flow** (`lib/actions/checkout.ts`).
- Idempotent, signature-verified Razorpay webhook (`app/api/webhooks/razorpay`).
- `/checkout`, `/checkout/success`, account order detail page, order confirmation email.

## [M1] — Storefront + Auth + Products — 2026-06-25

### Added
- Catalog (list/detail), categories, search, product gallery/reviews/wishlist.
- Full auth: register, login, Google OAuth, email verification, password reset.
- Account area: profile, addresses, orders, wishlist.

## [M0] — Foundation — 2026-06-24

### Added
- Next.js 15 + TS + Tailwind v4 + shadcn scaffold; full Prisma schema (23 models);
  service-client libs with keyless fallbacks; branded storefront shell.
- Neon PostgreSQL connected, `init` migration applied, database seeded.
