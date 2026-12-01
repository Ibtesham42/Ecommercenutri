import { describe, it, expect } from "vitest";
import { cartCouponMessage, couponShortfall } from "@/lib/coupon-progress";

const HEALTHY20 = { type: "PERCENT", value: 20, maxDiscount: 5000, minOrder: 49900 };
const LIVE = { freeShippingEnabled: true, freeShippingThreshold: 29900 }; // free ≥ ₹299

describe("couponShortfall (server rule: subtotal + delivery ≥ minimum)", () => {
  it.each([
    ["₹99 with ₹30 delivery → ₹400 more (crossing ₹299 makes delivery free)", 9900, 3000, 40000],
    ["₹99 with ₹49 delivery → ₹400 more", 9900, 4900, 40000],
    ["₹449 (free delivery) → ₹50 more", 44900, 0, 5000],
    ["₹498 → ₹1 more", 49800, 0, 100],
    ["₹499 → eligible", 49900, 0, 0],
    ["₹618 → eligible", 61800, 0, 0],
  ])("%s", (_l, sub, ship, want) => {
    expect(couponShortfall(49900, sub, ship, LIVE)).toBe(want);
  });

  it("counts the delivery charge when it stays (threshold above the minimum)", () => {
    const rule = { freeShippingEnabled: true, freeShippingThreshold: 60000 };
    expect(couponShortfall(49900, 45000, 4900, rule)).toBe(0); // ₹450 + ₹49 = ₹499
    expect(couponShortfall(49900, 40000, 4900, rule)).toBe(5000); // needs ₹450 subtotal
  });

  it("free delivery switched off: delivery always counts", () => {
    const rule = { freeShippingEnabled: false, freeShippingThreshold: 29900 };
    expect(couponShortfall(49900, 45000, 4900, rule)).toBe(0);
    expect(couponShortfall(49900, 30000, 4900, rule)).toBe(15000);
  });

  it("no minimum → never short", () => {
    expect(couponShortfall(null, 100, 0, LIVE)).toBe(0);
  });
});

const base = { code: "HEALTHY20", subtotal: 9900, shippingCharge: 3000, rule: LIVE };

describe("cartCouponMessage — signed out", () => {
  it("below the minimum: calculated amount, terms from the coupon", () => {
    const m = cartCouponMessage({ ...base, signedIn: false, publicTerms: HEALTHY20, server: null });
    expect(m.text).toBe("Add ₹400 more to unlock ₹50 OFF with HEALTHY20.");
    expect(m.tone).toBe("info");
  });

  it.each([[44900, "₹50"], [49800, "₹1"]])("subtotal %i → Add %s more", (sub, amt) => {
    const m = cartCouponMessage({ ...base, subtotal: sub, shippingCharge: 0, signedIn: false, publicTerms: HEALTHY20, server: null });
    expect(m.text).toBe(`Add ${amt} more to unlock ₹50 OFF with HEALTHY20.`);
  });

  it.each([49900, 61800])("eligible (%i): available, sign in — never 'applied'", (sub) => {
    const m = cartCouponMessage({ ...base, subtotal: sub, shippingCharge: 0, signedIn: false, publicTerms: HEALTHY20, server: null });
    expect(m.text).toBe("₹50 OFF with HEALTHY20 is available. Sign in to apply your discount.");
    expect(m.text).not.toMatch(/applied/);
  });

  it("unknown (non-public) code: no promise", () => {
    const m = cartCouponMessage({ ...base, code: "SECRET5", signedIn: false, publicTerms: null, server: null });
    expect(m.text).toBe("We'll check SECRET5 at checkout after you sign in.");
  });

  it("wording follows the coupon's real terms (no hard-coded ₹50/₹499)", () => {
    const other = { type: "PERCENT", value: 10, maxDiscount: 10000, minOrder: 30000 };
    const m = cartCouponMessage({ ...base, code: "SAVE10", signedIn: false, publicTerms: other, server: null });
    // ₹270 subtotal + ₹30 delivery = ₹300 minimum (below the ₹299 free-delivery line, so delivery counts).
    expect(m.text).toBe("Add ₹171 more to unlock 10% OFF (up to ₹100) with SAVE10.");
  });
});

describe("cartCouponMessage — signed in", () => {
  const si = { ...base, signedIn: true, publicTerms: HEALTHY20 };

  it("never says applied before the server confirms this cart", () => {
    expect(cartCouponMessage({ ...si, server: null })).toEqual({ tone: "pending", text: "Checking HEALTHY20…" });
  });

  it("applied: the server-confirmed discount", () => {
    const m = cartCouponMessage({
      ...si,
      subtotal: 61800,
      shippingCharge: 0,
      server: { code: "HEALTHY20", applied: true, discount: 5000, terms: HEALTHY20 },
    });
    expect(m).toEqual({ tone: "applied", text: "HEALTHY20 · ₹50 OFF applied" });
  });

  it("below minimum (₹498): calculated amount from the server's terms", () => {
    const m = cartCouponMessage({
      ...si,
      publicTerms: null,
      subtotal: 49800,
      shippingCharge: 0,
      server: { code: "HEALTHY20", applied: false, reason: "MIN_ORDER", message: "Add more…", terms: HEALTHY20 },
    });
    expect(m.text).toBe("Add ₹1 more to unlock ₹50 OFF with HEALTHY20.");
  });

  it("already used", () => {
    const m = cartCouponMessage({
      ...si,
      subtotal: 61800,
      server: { code: "HEALTHY20", applied: false, reason: "ALREADY_USED", message: "You've already used this coupon." },
    });
    expect(m).toEqual({ tone: "error", text: "You've already used HEALTHY20." });
  });

  it.each([
    ["INVALID", "This coupon code is not valid."],
    ["USAGE_LIMIT", "This coupon has reached its usage limit."],
    ["EXPIRED", "This coupon has expired."],
  ])("%s → the server's explanation", (reason, message) => {
    const m = cartCouponMessage({ ...si, server: { code: "HEALTHY20", applied: false, reason, message } });
    expect(m).toEqual({ tone: "error", text: message });
  });
});

describe("cartCouponMessage — pricing failures and recovery (signed in)", () => {
  const si = { ...base, signedIn: true, publicTerms: HEALTHY20, subtotal: 61800, shippingCharge: 0 };
  const COULDNT = "Couldn't check HEALTHY20 — it will be checked at checkout.";

  it("a failed request for the current cart never stays on 'Checking…'", () => {
    expect(cartCouponMessage({ ...si, server: null, failed: true })).toEqual({ tone: "info", text: COULDNT });
    expect(cartCouponMessage({ ...si, server: null, failed: false }).text).toBe("Checking HEALTHY20…");
  });

  it("rate-limited (UNVERIFIED) says nothing about the code", () => {
    const m = cartCouponMessage({
      ...si,
      code: "CART10",
      publicTerms: null,
      server: { code: "CART10", applied: false, reason: "UNVERIFIED", message: "We couldn't check this code right now." },
    });
    expect(m.text).toBe("Couldn't check CART10 — it will be checked at checkout.");
    expect(m.text).not.toMatch(/expired|valid|minimum|used/i);
  });

  it("recovers: a later successful check for the current cart wins over the failure", () => {
    const m = cartCouponMessage({
      ...si,
      failed: true,
      server: { code: "HEALTHY20", applied: true, discount: 5000, terms: HEALTHY20 },
    });
    expect(m).toEqual({ tone: "applied", text: "HEALTHY20 · ₹50 OFF applied" });
  });

  it("signed-out messages are unaffected by request failures", () => {
    const m = cartCouponMessage({ ...base, signedIn: false, publicTerms: HEALTHY20, server: null, failed: true });
    expect(m.text).toBe("Add ₹400 more to unlock ₹50 OFF with HEALTHY20.");
  });
});
