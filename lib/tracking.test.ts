import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  validTagIds,
  isPurchaseTrackable,
  itemsValue,
  PURCHASE_EVENT_WINDOW_MS,
  purchaseEventId,
  toGa4Items,
  type PurchaseCheckOrder,
  type PurchasePayload,
} from "@/lib/tracking";

const NOW = Date.parse("2026-12-01T10:00:00Z");
const order = (over: Partial<PurchaseCheckOrder> = {}): PurchaseCheckOrder => ({
  status: "PENDING",
  paymentStatus: "PAID",
  paymentMethod: "RAZORPAY",
  stockDeducted: true,
  createdAt: new Date(NOW - 60_000),
  ...over,
});

describe("isPurchaseTrackable", () => {
  it("counts a paid, confirmed online order", () => {
    expect(isPurchaseTrackable(order(), NOW)).toBe(true);
  });

  it("never counts an unpaid or failed online attempt", () => {
    expect(isPurchaseTrackable(order({ paymentStatus: "PENDING", stockDeducted: false }), NOW)).toBe(false);
    expect(isPurchaseTrackable(order({ paymentStatus: "FAILED", stockDeducted: false }), NOW)).toBe(false);
    // Paid flag without the confirmation claim is not a completed sale yet.
    expect(isPurchaseTrackable(order({ stockDeducted: false }), NOW)).toBe(false);
  });

  it("counts a system-confirmed COD order (payment collected on delivery)", () => {
    expect(isPurchaseTrackable(order({ paymentMethod: "COD", paymentStatus: "PENDING" }), NOW)).toBe(true);
    expect(isPurchaseTrackable(order({ paymentMethod: "COD", paymentStatus: "PAID", status: "DELIVERED" }), NOW)).toBe(true);
  });

  it("does not count an unconfirmed COD order", () => {
    expect(isPurchaseTrackable(order({ paymentMethod: "COD", paymentStatus: "PENDING", stockDeducted: false }), NOW)).toBe(false);
  });

  it.each(["CANCELLED", "REFUNDED", "RETURNED"])("never counts a %s order", (status) => {
    expect(isPurchaseTrackable(order({ status }), NOW)).toBe(false);
    expect(isPurchaseTrackable(order({ status, paymentMethod: "COD", paymentStatus: "PENDING" }), NOW)).toBe(false);
  });

  it("ignores success pages reopened after the event window", () => {
    const old = new Date(NOW - PURCHASE_EVENT_WINDOW_MS - 1);
    expect(isPurchaseTrackable(order({ createdAt: old }), NOW)).toBe(false);
  });
});

describe("validTagIds", () => {
  it("keeps well-formed ids and drops anything else", () => {
    expect(validTagIds({ gaId: " g-abc123xyz ", gtmId: "GTM-K9X2", metaPixelId: "1234567890123" })).toEqual({
      gaId: "G-ABC123XYZ",
      gtmId: "GTM-K9X2",
      metaPixelId: "1234567890123",
    });
    expect(
      validTagIds({ gaId: "UA-1234-1", gtmId: "<script>", metaPixelId: "fbq('init','1')" }),
    ).toEqual({ gaId: "", gtmId: "", metaPixelId: "" });
    expect(validTagIds({})).toEqual({ gaId: "", gtmId: "", metaPixelId: "" });
  });
});

describe("payload builders", () => {
  it("converts paise to rupees and clamps quantities", () => {
    const items = [
      { id: "v1", name: "Classic Salted Makhana 80g", variant: "80g", price: 19900, quantity: 2 },
      { id: "v2", name: "Turmeric", price: 13900, quantity: 0 },
    ];
    expect(itemsValue(items)).toBe(19900 * 2 + 13900);
    expect(toGa4Items(items)).toEqual([
      { item_id: "v1", item_name: "Classic Salted Makhana 80g", item_variant: "80g", price: 199, quantity: 2 },
      { item_id: "v2", item_name: "Turmeric", price: 139, quantity: 1 },
    ]);
    expect(purchaseEventId("NY-1001")).toBe("purchase_NY-1001");
  });
});

// ---------------------------------------------------------------------------
// Browser dispatch: consent gating + per-platform purchase dedupe
// ---------------------------------------------------------------------------

type Call = unknown[];
let win: EventTarget & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
let gaCalls: Call[];
let fbCalls: Call[];
let storage: Map<string, string>;

function setConsent(analytics: boolean, marketing: boolean | null) {
  (globalThis as unknown as { document: { cookie: string } }).document.cookie =
    marketing === null ? "" : `nut_consent=v1.a${analytics ? 1 : 0}.m${marketing ? 1 : 0}`;
}

const PAYLOAD: PurchasePayload = {
  transactionId: "NY-1001",
  value: 41900,
  tax: 1995,
  shipping: 0,
  coupon: null,
  paymentType: "online",
  items: [{ id: "v1", name: "Phool Makhana 250g", variant: "250g", price: 41900, quantity: 1 }],
};

describe("emit* (browser)", () => {
  beforeEach(() => {
    vi.resetModules();
    gaCalls = [];
    fbCalls = [];
    storage = new Map();
    win = Object.assign(new EventTarget(), {
      gtag: (...a: unknown[]) => void gaCalls.push(a),
      fbq: (...a: unknown[]) => void fbCalls.push(a),
    });
    const g = globalThis as unknown as Record<string, unknown>;
    g.window = win;
    g.document = { cookie: "" };
    g.localStorage = {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => void storage.set(k, v),
    };
  });

  afterEach(() => {
    const g = globalThis as unknown as Record<string, unknown>;
    delete g.window;
    delete g.document;
    delete g.localStorage;
  });

  it("sends nothing without a consent choice", async () => {
    const t = await import("@/lib/tracking");
    setConsent(false, null);
    t.emitViewItem(PAYLOAD.items[0]);
    t.emitAddToCart(PAYLOAD.items[0]);
    t.emitBeginCheckout(PAYLOAD.items);
    t.emitPurchase(PAYLOAD);
    expect(gaCalls).toEqual([]);
    expect(fbCalls).toEqual([]);
  });

  it("respects each purpose separately", async () => {
    const t = await import("@/lib/tracking");
    setConsent(true, false);
    t.emitAddToCart(PAYLOAD.items[0]);
    expect(gaCalls.map((c) => c[1])).toEqual(["add_to_cart"]);
    expect(fbCalls).toEqual([]);

    setConsent(false, true);
    t.emitAddToCart(PAYLOAD.items[0]);
    expect(gaCalls).toHaveLength(1);
    expect(fbCalls.map((c) => c[1])).toEqual(["AddToCart"]);
  });

  it("sends a purchase once per platform, with dedupe ids", async () => {
    const t = await import("@/lib/tracking");
    setConsent(true, true);
    t.emitPurchase(PAYLOAD);
    t.emitPurchase(PAYLOAD); // reload of the success page
    expect(gaCalls).toHaveLength(1);
    expect(gaCalls[0][1]).toBe("purchase");
    expect(gaCalls[0][2]).toMatchObject({ transaction_id: "NY-1001", value: 419, currency: "INR", payment_type: "online" });
    expect(fbCalls).toHaveLength(1);
    expect(fbCalls[0][1]).toBe("Purchase");
    expect(fbCalls[0][3]).toEqual({ eventID: "purchase_NY-1001" });
    expect(fbCalls[0][2]).toMatchObject({ payment_type: "online", value: 419, currency: "INR" });
  });

  it("delivers to Meta when marketing consent arrives after analytics", async () => {
    const t = await import("@/lib/tracking");
    setConsent(true, false);
    t.emitPurchase(PAYLOAD);
    expect(gaCalls).toHaveLength(1);
    expect(fbCalls).toHaveLength(0);
    setConsent(true, true);
    t.emitPurchase(PAYLOAD);
    expect(gaCalls).toHaveLength(1); // not re-sent to GA4
    expect(fbCalls).toHaveLength(1);
  });

  it("queues events raised before the tag loads and flushes them when ready", async () => {
    const t = await import("@/lib/tracking");
    delete win.gtag;
    setConsent(true, false);
    t.emitViewItem(PAYLOAD.items[0]);
    expect(gaCalls).toHaveLength(0);
    win.gtag = (...a: unknown[]) => void gaCalls.push(a);
    win.dispatchEvent(new Event(t.TAGS_READY_EVENT));
    expect(gaCalls.map((c) => c[1])).toEqual(["view_item"]);
  });

  it("drops queued events if consent is withdrawn before the tag loads", async () => {
    const t = await import("@/lib/tracking");
    delete win.gtag;
    setConsent(true, false);
    t.emitViewItem(PAYLOAD.items[0]);
    setConsent(false, false);
    win.gtag = (...a: unknown[]) => void gaCalls.push(a);
    win.dispatchEvent(new Event(t.TAGS_READY_EVENT));
    expect(gaCalls).toHaveLength(0);
  });
});
