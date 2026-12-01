import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
const findFirst = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { coupon: { findFirst: (...a: unknown[]) => findFirst(...a) } } }));
const checkRateLimit = vi.fn();
vi.mock("@/lib/rate-limit", () => ({
  limiters: { checkout: { name: "checkout-limiter" } },
  checkRateLimit: (...a: unknown[]) => checkRateLimit(...a),
}));
const validateCoupon = vi.fn();
vi.mock("@/lib/coupons", () => ({ validateCoupon: (...a: unknown[]) => validateCoupon(...a) }));

import { previewCouponStatus, UNVERIFIED_COUPON_MESSAGE } from "@/lib/coupon-preview";

const args = (code: string) => ({
  code,
  userId: "u1",
  subtotal: 61800,
  cart: { productIds: ["p1"], categoryIds: [] },
  shippingFee: 0,
});
const HEALTHY20 = { id: "c1", code: "HEALTHY20", type: "PERCENT", value: 20, maxDiscount: 5000, minOrder: 49900 };

beforeEach(() => {
  findFirst.mockReset();
  checkRateLimit.mockReset();
  validateCoupon.mockReset();
});

describe("previewCouponStatus — public offers", () => {
  it("are never rate-limited and return the full server verdict", async () => {
    findFirst.mockResolvedValue({ id: "c1" });
    validateCoupon.mockResolvedValue({ ok: true, coupon: HEALTHY20, discount: 5000 });
    const r = await previewCouponStatus(args(" healthy20 "));
    expect(checkRateLimit).not.toHaveBeenCalled();
    expect(findFirst.mock.calls[0][0].where).toEqual({ code: "HEALTHY20", isPublic: true, ownerUserId: null });
    expect(r.discount).toBe(5000);
    expect(r.status).toMatchObject({ code: "HEALTHY20", applied: true, discount: 5000, terms: { minOrder: 49900, maxDiscount: 5000 } });
  });

  it("pass validateCoupon the same subtotal, user, cart and delivery fee as checkout", async () => {
    findFirst.mockResolvedValue({ id: "c1" });
    validateCoupon.mockResolvedValue({ ok: false, error: "Add more…", reason: "MIN_ORDER", terms: HEALTHY20 });
    await previewCouponStatus({ ...args("HEALTHY20"), subtotal: 49800, shippingFee: 3000 });
    expect(validateCoupon).toHaveBeenCalledWith("HEALTHY20", 49800, "u1", { productIds: ["p1"], categoryIds: [] }, { shippingFee: 3000 });
  });
});

describe("previewCouponStatus — private / unknown codes (shared 10/min limit)", () => {
  it("within the limit: same limiter + key as applyCoupon, normal reasons", async () => {
    findFirst.mockResolvedValue(null);
    checkRateLimit.mockResolvedValue({ success: true });
    validateCoupon.mockResolvedValue({ ok: false, error: "This coupon has expired.", reason: "EXPIRED" });
    const r = await previewCouponStatus(args("CART10"));
    expect(checkRateLimit).toHaveBeenCalledWith({ name: "checkout-limiter" }, "coupon:u1");
    expect(r.status).toEqual({ code: "CART10", applied: false, reason: "EXPIRED", message: "This coupon has expired." });
  });

  it("over the limit: generic, no lookup of the code's rules, no discount", async () => {
    findFirst.mockResolvedValue(null);
    checkRateLimit.mockResolvedValue({ success: false });
    const r = await previewCouponStatus(args("CART10"));
    expect(validateCoupon).not.toHaveBeenCalled();
    expect(r).toEqual({
      discount: 0,
      status: { code: "CART10", applied: false, reason: "UNVERIFIED", message: UNVERIFIED_COUPON_MESSAGE },
    });
  });

  it("over the limit: an unknown code and an existing private code get identical answers", async () => {
    findFirst.mockResolvedValue(null);
    checkRateLimit.mockResolvedValue({ success: false });
    const unknown = await previewCouponStatus(args("ZZZZ99"));
    const priv = await previewCouponStatus(args("ABDUR"));
    expect({ ...unknown.status, code: "X" }).toEqual({ ...priv.status, code: "X" });
    expect(unknown.status).not.toHaveProperty("terms");
  });

  it("over the limit: even a valid private code shows no discount in the cart (checkout still validates it)", async () => {
    findFirst.mockResolvedValue(null);
    checkRateLimit.mockResolvedValue({ success: false });
    validateCoupon.mockResolvedValue({ ok: true, coupon: { ...HEALTHY20, code: "ABDUR" }, discount: 9000 });
    const r = await previewCouponStatus(args("ABDUR"));
    expect(r.discount).toBe(0);
    expect(r.status).toMatchObject({ applied: false, reason: "UNVERIFIED" });
  });

  it("limiter fail-open (Redis down / keyless) keeps today's behaviour", async () => {
    findFirst.mockResolvedValue(null);
    checkRateLimit.mockResolvedValue({ success: true, limit: 0, remaining: 0, reset: 0 });
    validateCoupon.mockResolvedValue({ ok: true, coupon: { ...HEALTHY20, code: "CART10" }, discount: 3000 });
    const r = await previewCouponStatus(args("CART10"));
    expect(r.status).toMatchObject({ applied: true, discount: 3000 });
  });

  it("someone else's personal (Spin) code is treated as private, and still reads 'not valid'", async () => {
    findFirst.mockResolvedValue(null); // ownerUserId: null filter excludes personal codes
    checkRateLimit.mockResolvedValue({ success: true });
    validateCoupon.mockResolvedValue({ ok: false, error: "This coupon code is not valid.", reason: "INVALID" });
    const r = await previewCouponStatus(args("SPIN-ABC123"));
    expect(checkRateLimit).toHaveBeenCalled();
    expect(r.status).toEqual({ code: "SPIN-ABC123", applied: false, reason: "INVALID", message: "This coupon code is not valid." });
  });
});
