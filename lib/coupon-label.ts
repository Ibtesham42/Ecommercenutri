import { formatPrice } from "@/lib/format";

/**
 * Shopper-facing wording for a coupon's value, built from its REAL terms so no
 * surface can overstate it. Client-safe (no Prisma). Amounts in paise.
 *
 * A percent coupon whose cap always applies is described by the cap: HEALTHY20
 * (20%, min ₹499, max ₹50) gives every eligible order exactly ₹50, because 20%
 * of the ₹499 minimum is already ₹99.80 — so it reads "₹50 OFF", never "20% OFF".
 */
export type CouponTerms = {
  type: string; // "PERCENT" | "FIXED"
  value: number;
  maxDiscount?: number | null;
  minOrder?: number | null;
};

/** True when the cap binds on every order that meets the minimum. */
export function capAlwaysApplies(c: CouponTerms): boolean {
  return (
    c.type === "PERCENT" &&
    Boolean(c.maxDiscount) &&
    Boolean(c.minOrder) &&
    ((c.minOrder as number) * c.value) / 100 >= (c.maxDiscount as number)
  );
}

/** "₹50 OFF" · "10% OFF (up to ₹100)" · "15% OFF" · "₹30 OFF". */
export function couponValueLabel(c: CouponTerms): string {
  if (c.type !== "PERCENT") return `${formatPrice(c.value)} OFF`;
  if (capAlwaysApplies(c)) return `${formatPrice(c.maxDiscount as number)} OFF`;
  if (c.maxDiscount) return `${c.value}% OFF (up to ${formatPrice(c.maxDiscount)})`;
  return `${c.value}% OFF`;
}

/** Explicit cap line for detail views ("Maximum discount ₹50"), or null. */
export function couponCapNote(c: CouponTerms): string | null {
  return c.type === "PERCENT" && c.maxDiscount ? `Maximum discount ${formatPrice(c.maxDiscount)}` : null;
}
