import { prisma } from "@/lib/prisma";
import { couponValueLabel } from "@/lib/coupon-label";

/** Active, public, in-window coupons — the shopper-facing /offers page and the
 *  cart teaser both read from this single query. */
export async function getPublicCoupons() {
  const now = new Date();
  return prisma.coupon.findMany({
    where: {
      isActive: true,
      isPublic: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
}

/** Shopper wording for a coupon's value from its live row ("₹50 OFF" for
 *  HEALTHY20's always-binding cap); the percent fallback only when the coupon
 *  doesn't exist (yet) or can't be read. */
export async function getCouponValueLabel(code: string, fallbackPercent: number): Promise<string> {
  try {
    const c = await prisma.coupon.findUnique({
      where: { code },
      select: { type: true, value: true, maxDiscount: true, minOrder: true, isActive: true },
    });
    if (c?.isActive) return couponValueLabel(c);
  } catch (err) {
    console.error("[offers] getCouponValueLabel failed:", err);
  }
  return `${fallbackPercent}% OFF`;
}
