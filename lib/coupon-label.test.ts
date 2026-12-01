import { describe, it, expect } from "vitest";
import { capAlwaysApplies, couponCapNote, couponValueLabel } from "@/lib/coupon-label";

const HEALTHY20 = { type: "PERCENT", value: 20, maxDiscount: 5000, minOrder: 49900 };

describe("couponValueLabel", () => {
  it("describes HEALTHY20 by its always-binding ₹50 cap", () => {
    expect(capAlwaysApplies(HEALTHY20)).toBe(true);
    expect(couponValueLabel(HEALTHY20)).toBe("₹50 OFF");
    expect(couponCapNote(HEALTHY20)).toBe("Maximum discount ₹50");
  });

  it("shows percent + cap when the cap only sometimes applies", () => {
    const c = { type: "PERCENT", value: 10, maxDiscount: 10000, minOrder: 29900 };
    expect(capAlwaysApplies(c)).toBe(false);
    expect(couponValueLabel(c)).toBe("10% OFF (up to ₹100)");
    expect(couponValueLabel({ ...c, minOrder: null })).toBe("10% OFF (up to ₹100)");
  });

  it("plain percent and fixed coupons", () => {
    expect(couponValueLabel({ type: "PERCENT", value: 15, maxDiscount: null, minOrder: null })).toBe("15% OFF");
    expect(couponValueLabel({ type: "FIXED", value: 3000, minOrder: 19900 })).toBe("₹30 OFF");
    expect(couponCapNote({ type: "FIXED", value: 3000, maxDiscount: 5000 })).toBeNull();
  });
});
