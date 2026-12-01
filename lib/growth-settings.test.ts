import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/store-setting-row", () => ({ getStoreSettingRow: vi.fn() }));

import { GROWTH_DEFAULTS, resolveGrowth, WELCOME_COUPON_MAX_DISCOUNT, WELCOME_COUPON_MIN_ORDER } from "@/lib/growth-settings";

describe("growth defaults", () => {
  it("carry the owner-approved offer wording (₹50 cap decision, 1 Dec 2026)", () => {
    expect(GROWTH_DEFAULTS.couponCode).toBe("HEALTHY20");
    expect(GROWTH_DEFAULTS.couponPercent).toBe(20);
    expect(GROWTH_DEFAULTS.stickyText).toBe("Get ₹50 OFF on orders above ₹499 with code HEALTHY20.");
    expect(GROWTH_DEFAULTS.popupTitle).toBe("A Better Way to Snack Starts Here.");
    expect(GROWTH_DEFAULTS.popupSubtitle).toBe("Get ₹50 OFF on orders above ₹499 with code HEALTHY20.");
    expect(WELCOME_COUPON_MIN_ORDER).toBe(49_900);
    expect(WELCOME_COUPON_MAX_DISCOUNT).toBe(5_000);
  });

  it("never advertise a percentage the ₹50 cap would contradict", () => {
    expect(GROWTH_DEFAULTS.stickyText).not.toMatch(/%/);
    expect(GROWTH_DEFAULTS.popupSubtitle).not.toMatch(/%/);
  });

  it("contain no customer-count or popularity claims", () => {
    const copy = [GROWTH_DEFAULTS.stickyText, GROWTH_DEFAULTS.popupTitle, GROWTH_DEFAULTS.popupSubtitle].join(" ");
    expect(copy).not.toMatch(/thousand|lakh|customers|loved|best.?sell|#1|join \d/i);
  });

  it("falls back to the defaults for blank stored values", () => {
    expect(resolveGrowth({ popupTitle: "  ", stickyText: "" })).toMatchObject({
      popupTitle: GROWTH_DEFAULTS.popupTitle,
      stickyText: GROWTH_DEFAULTS.stickyText,
    });
    expect(resolveGrowth(null).couponCode).toBe("HEALTHY20");
  });
});
