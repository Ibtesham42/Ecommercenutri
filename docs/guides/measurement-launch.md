# Measurement launch runbook (GA4 + Meta Pixel)

Operational checklist for switching on consent-gated GA4 / Meta Pixel after the
Phase 0 + 1 release. How the code works: `docs/analytics.md` → "Third-party measurement".

## 1. What purchase events mean — and don't

| Event | Sent when | Label |
| --- | --- | --- |
| Online `purchase` / `Purchase` | Razorpay payment **captured** and the order confirmed | `payment_type: "online"` |
| COD `purchase` / `Purchase` | COD order **confirmed at placement** (cash NOT collected yet) | `payment_type: "cod"` |

- Tracking events are **not proof of collected revenue.** Admin delivered/collected
  revenue stays the financial source of truth (formal definitions arrive in Phase 4).
- **Not reversed automatically in GA4 or Meta:** cancellations, failed deliveries
  (RTO), refunds and returns. A cancelled or undelivered COD order stays counted as a
  purchase in GA4/Meta. (GA4 reversal needs server-side Measurement Protocol `refund`
  events — proposed for Phase 4; Meta has no refund event.)
- **COD attribution limits:** COD revenue in GA4/Meta = *placed*, not *collected*; RTO
  inflates it. Meta ad optimisation on `Purchase` therefore also learns from COD
  orders that never pay. Compare GA4/Meta purchases against Admin delivered orders
  weekly; treat the gap as your COD failure rate.
- Each order is sent at most once per platform: GA4 `transaction_id` = order number,
  Meta `eventID` = `purchase_<orderNumber>`, plus a browser marker; never for orders
  older than 24 h, cancelled, refunded or returned.
- Visitors who reject cookies are not in GA4/Meta at all. Admin first-party analytics
  still count them (no personal data).

## 2. Owner settings to verify before saving the IDs

**Meta Events Manager** (Data sources → your pixel → **Settings**):
- **Automatic advanced matching: OFF.** When on, the Pixel hashes email/phone typed
  into page forms and sends them to Meta, which contradicts our privacy policy.
- **Track events automatically without code** (Event setup): **OFF** — only our coded
  events should be sent.
- Menu names change; if a setting cannot be found, stop and check Meta's help centre
  before saving the Pixel ID.

**GA4** (Admin):
- Data settings → Data filters → **Developer traffic** filter: create it and set it
  **Active** before testing, so debug-mode test events stay out of reports but remain
  visible in DebugView. Do NOT activate an *Internal traffic* filter that matches your
  own IP while testing — it also hides DebugView.
- Custom definitions → event-scoped dimension **`payment_type`** (so reports split
  COD vs online).
- Leave Google signals / ads personalisation off unless you decide otherwise.

**NutriYet Admin → SEO & Social Share → Search & Analytics:** leave **GTM empty**
(it would duplicate GA4 events and can load tags outside our consent split).

## 3. Production-mode test plan (pre-deploy, local)

Run on the release commit, never against production data:
1. Throwaway Postgres + `prisma migrate deploy` + synthetic seed; every `.env` key
   blanked by the launcher; tag IDs fake (`G-SMOKE0001`, `1234567890123`).
2. `next build` then `next start` (production mode) on localhost.
3. Playwright suite with all Google/Meta requests intercepted and stubbed:
   keyless parity · banner wording at 320–1366 px · `/offers` + cart cap wording ·
   admin SEO/reviews/messages · consent Reject / analytics-only / Accept / withdraw ·
   view_item, add_to_cart, begin_checkout · COD + demo-online purchase once each ·
   reload dedupe · no purchase for unpaid / cancelled / old / unconfirmed orders ·
   `/unsubscribe` and token/email URLs never load tags · mobile layout + CLS.

## 4. Post-deployment verification with the real IDs

Do this on a phone and a laptop, with browser DevTools → Network filtered to
`google|facebook`:
1. Before saving IDs: site looks unchanged, no banner, no google/facebook requests.
2. Save GA4 + Pixel IDs. New private window → banner shows; **zero** google/facebook
   requests before a choice.
3. **Reject** → still zero requests after navigating 3 pages.
4. Footer **Cookie preferences** → **Accept**. Open `tagassistant.google.com`, connect
   to nutriyet.in (puts your browser in debug mode) → GA4 **Admin → DebugView** shows
   `page_view`. Meta **Events Manager → Test events** → enter the site URL → PageView.
5. Product page → `view_item` / ViewContent; Add to cart → `add_to_cart` / AddToCart;
   Checkout → `begin_checkout` / InitiateCheckout.
6. Network check: requests to `facebook.com/tr` must not contain `ud[em]`, `ud[ph]` or
   other `ud[...]` (hashed personal data) parameters. If they do, Automatic advanced
   matching is still on — clear the Pixel ID immediately.
7. Purchase test: only with a genuine order you will fulfil (or accept one placed
   sale in reports). Expect exactly one `purchase` with `transaction_id` = the order
   number and `payment_type` = `cod`/`online`; reload the success page → no second one.
   A cancelled test order will remain counted in GA4/Meta.
8. Open a marketing-email unsubscribe link → zero google/facebook requests.
9. Open `https://nutriyet.in/?utm_source=instagram&utm_medium=social&utm_campaign=launch-test`
   → next day, Admin → Insights traffic sources shows Instagram.
10. Withdraw consent (Cookie preferences → Reject) → no further events.

## 5. Rollback

- Tracking only: clear the GA4 / Pixel IDs in Admin → instant, no deploy.
- Code: Vercel → promote the previous deployment (instant), or `git revert` the
  release commit. No database migration is involved.
