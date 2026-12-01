/**
 * Third-party ecommerce measurement (GA4 + Meta Pixel).
 *
 * Plain module (NOT "use client"): the pure builders + `isPurchaseTrackable` are
 * shared with server components; the `emit*` helpers touch `window` only when
 * called, and every one of them is a no-op unless the visitor consented to that
 * purpose AND the tag has actually loaded. Amounts are integer paise everywhere
 * in the app; platforms want major units, so conversion happens only here.
 *
 * Event map (GA4 recommended events ↔ Meta standard events):
 *   view_item       ↔ ViewContent      (product page)
 *   add_to_cart     ↔ AddToCart        (cart store — every add path)
 *   begin_checkout  ↔ InitiateCheckout (checkout page)
 *   purchase        ↔ Purchase         (order success page, server-gated)
 */

import { readConsent } from "@/lib/consent";
import { paiseToRupees } from "@/lib/format";

export const CURRENCY = "INR";

export type TagIds = { gaId: string; gtmId: string; metaPixelId: string };

/** Admin-entered tag IDs, kept only when well-formed (G-…, GTM-…, numeric
 *  Pixel id). A typo or pasted snippet is treated as "not configured" rather
 *  than being passed to a third-party script. */
export function validTagIds(ids: { gaId?: string | null; gtmId?: string | null; metaPixelId?: string | null }): TagIds {
  const t = (v: string | null | undefined) => (v ?? "").trim().toUpperCase();
  const ga = t(ids.gaId);
  const gtm = t(ids.gtmId);
  const px = (ids.metaPixelId ?? "").trim();
  return {
    gaId: /^G-[A-Z0-9]{4,20}$/.test(ga) ? ga : "",
    gtmId: /^GTM-[A-Z0-9]{4,12}$/.test(gtm) ? gtm : "",
    metaPixelId: /^\d{6,20}$/.test(px) ? px : "",
  };
}

export type TrackItem = {
  /** Variant id when known (what was actually bought), else product id. */
  id: string;
  name: string;
  variant?: string | null;
  /** Unit price in paise (effective/sale price). */
  price: number;
  quantity: number;
};

export type Ga4Item = {
  item_id: string;
  item_name: string;
  item_variant?: string;
  price: number;
  quantity: number;
};

export function toGa4Items(items: readonly TrackItem[]): Ga4Item[] {
  return items.map((i) => ({
    item_id: i.id,
    item_name: i.name.slice(0, 100),
    ...(i.variant ? { item_variant: i.variant.slice(0, 100) } : {}),
    price: paiseToRupees(i.price),
    quantity: Math.max(1, Math.round(i.quantity)),
  }));
}

/** Sum of unit price × quantity, in paise. */
export function itemsValue(items: readonly TrackItem[]): number {
  return items.reduce((n, i) => n + Math.round(i.price) * Math.max(1, Math.round(i.quantity)), 0);
}

export function metaContents(items: readonly TrackItem[]) {
  return items.map((i) => ({ id: i.id, quantity: Math.max(1, Math.round(i.quantity)), item_price: paiseToRupees(i.price) }));
}

// ---------------------------------------------------------------------------
// Purchase gating (server-side, pure)
// ---------------------------------------------------------------------------

/** Purchase events are only sent shortly after the order is placed — a success
 *  URL reopened later (another device, a bookmark) must not report a new sale. */
export const PURCHASE_EVENT_WINDOW_MS = 24 * 60 * 60 * 1000;

const NON_SALE_STATUSES = new Set(["CANCELLED", "REFUNDED", "RETURNED"]);

export type PurchaseCheckOrder = {
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  stockDeducted: boolean;
  createdAt: Date;
};

/**
 * Whether an order counts as a sale for ad/analytics platforms:
 *  - online (Razorpay): payment captured (`paymentStatus = PAID`) and confirmed;
 *  - COD: confirmed by the system (`stockDeducted`, the same single signal the
 *    order engine and coupon limits use) — payment is collected on delivery;
 *  - never cancelled / refunded / returned, never older than the event window.
 */
export function isPurchaseTrackable(o: PurchaseCheckOrder, now: number = Date.now()): boolean {
  if (NON_SALE_STATUSES.has(o.status)) return false;
  if (!o.stockDeducted) return false;
  if (now - o.createdAt.getTime() > PURCHASE_EVENT_WINDOW_MS) return false;
  if (o.paymentMethod === "RAZORPAY") return o.paymentStatus === "PAID";
  if (o.paymentMethod === "COD") return o.paymentStatus === "PENDING" || o.paymentStatus === "PAID";
  return false;
}

export type PurchasePayload = {
  /** Order number — GA4 transaction_id and the Meta event id (dedupe key). */
  transactionId: string;
  /** Order total in paise (what the customer pays, incl. shipping + COD fee). */
  value: number;
  tax: number;
  shipping: number;
  coupon?: string | null;
  paymentType: "online" | "cod";
  items: TrackItem[];
};

export function purchaseEventId(transactionId: string): string {
  return `purchase_${transactionId}`;
}

/** localStorage key that stops a reload of the success page re-reporting a sale
 *  to one platform (per platform, so a later marketing opt-in still reaches Meta). */
export function purchaseSentKey(platform: "ga4" | "meta", transactionId: string): string {
  return `nut_px_${platform}_${transactionId}`;
}

// ---------------------------------------------------------------------------
// Browser dispatch (consent-gated no-ops on the server)
// ---------------------------------------------------------------------------

/** Fired by MarketingTags after a tag initialises, so queued events can flush. */
export const TAGS_READY_EVENT = "nut:tags-ready";

type Fn = (...args: unknown[]) => void;
type Platform = "gtag" | "fbq";

// Events raised before the tag initialised (page effects can run before the
// layout's tag loader on the first render) wait here instead of being lost.
const queued: Record<Platform, unknown[][]> = { gtag: [], fbq: [] };
let flushBound = false;

function flushQueued(): void {
  for (const platform of ["gtag", "fbq"] as const) {
    const fn = (window as unknown as Record<string, Fn | undefined>)[platform];
    if (typeof fn !== "function") continue;
    const purpose = platform === "gtag" ? "analytics" : "marketing";
    const items = queued[platform].splice(0);
    if (!readConsent()?.[purpose]) continue; // consent withdrawn meanwhile — drop
    for (const args of items) {
      try {
        fn(...args);
      } catch {
        /* ignore */
      }
    }
  }
}

function platformFn(platform: Platform): Fn | null {
  if (typeof window === "undefined") return null;
  const purpose = platform === "gtag" ? "analytics" : "marketing";
  if (!readConsent()?.[purpose]) return null;
  const fn = (window as unknown as Record<string, Fn | undefined>)[platform];
  if (typeof fn === "function") return fn;
  if (!flushBound) {
    flushBound = true;
    window.addEventListener(TAGS_READY_EVENT, flushQueued);
  }
  return (...args: unknown[]) => {
    if (queued[platform].length < 50) queued[platform].push(args);
  };
}

const gtagFn = () => platformFn("gtag");
const fbqFn = () => platformFn("fbq");

function safe(fn: () => void): void {
  try {
    fn();
  } catch {
    /* measurement must never break the shop */
  }
}

export function emitViewItem(item: TrackItem): void {
  safe(() => {
    const value = paiseToRupees(itemsValue([item]));
    gtagFn()?.("event", "view_item", { currency: CURRENCY, value, items: toGa4Items([item]) });
    fbqFn()?.("track", "ViewContent", {
      currency: CURRENCY,
      value,
      content_ids: [item.id],
      content_type: "product",
      content_name: item.name,
    });
  });
}

export function emitAddToCart(item: TrackItem): void {
  safe(() => {
    const value = paiseToRupees(itemsValue([item]));
    gtagFn()?.("event", "add_to_cart", { currency: CURRENCY, value, items: toGa4Items([item]) });
    fbqFn()?.("track", "AddToCart", {
      currency: CURRENCY,
      value,
      content_ids: [item.id],
      content_type: "product",
      contents: metaContents([item]),
    });
  });
}

export function emitBeginCheckout(items: readonly TrackItem[]): void {
  if (items.length === 0) return;
  safe(() => {
    const value = paiseToRupees(itemsValue(items));
    gtagFn()?.("event", "begin_checkout", { currency: CURRENCY, value, items: toGa4Items(items) });
    fbqFn()?.("track", "InitiateCheckout", {
      currency: CURRENCY,
      value,
      content_ids: items.map((i) => i.id),
      content_type: "product",
      contents: metaContents(items),
      num_items: items.reduce((n, i) => n + Math.max(1, Math.round(i.quantity)), 0),
    });
  });
}

function alreadySent(key: string): boolean {
  try {
    return Boolean(localStorage.getItem(key));
  } catch {
    return false; // storage blocked — platform-side dedupe (transaction_id / eventID) still applies
  }
}

function markSent(key: string): void {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * Report a confirmed sale at most once per order, per platform, per browser.
 * Safe to call repeatedly (on mount, on consent change, when a tag finishes
 * loading): each platform is sent only when consented + loaded + not yet sent.
 * Platform-side dedupe backs this up: GA4 `transaction_id`, Meta `eventID`.
 */
export function emitPurchase(p: PurchasePayload): void {
  if (typeof window === "undefined") return;
  const value = paiseToRupees(p.value);

  const gaKey = purchaseSentKey("ga4", p.transactionId);
  const g = gtagFn();
  if (g && !alreadySent(gaKey)) {
    safe(() =>
      g("event", "purchase", {
        transaction_id: p.transactionId,
        currency: CURRENCY,
        value,
        tax: paiseToRupees(p.tax),
        shipping: paiseToRupees(p.shipping),
        ...(p.coupon ? { coupon: p.coupon } : {}),
        payment_type: p.paymentType,
        items: toGa4Items(p.items),
      }),
    );
    markSent(gaKey);
  }

  const metaKey = purchaseSentKey("meta", p.transactionId);
  const f = fbqFn();
  if (f && !alreadySent(metaKey)) {
    safe(() =>
      f(
        "track",
        "Purchase",
        {
          currency: CURRENCY,
          value,
          content_ids: p.items.map((i) => i.id),
          content_type: "product",
          contents: metaContents(p.items),
          num_items: p.items.reduce((n, i) => n + Math.max(1, Math.round(i.quantity)), 0),
          // "cod" = order confirmed, cash NOT yet collected (see docs/analytics.md).
          payment_type: p.paymentType,
        },
        { eventID: purchaseEventId(p.transactionId) },
      ),
    );
    markSent(metaKey);
  }
}
