import "server-only";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, limiters } from "@/lib/rate-limit";
import {
  validateCoupon,
  type CouponFailReason,
  type CouponLine,
  type CouponPublicTerms,
} from "@/lib/coupons";

/** Generic answer when a private code can't be checked (rate limit): reveals
 *  neither whether the code exists nor why it would fail. */
export const UNVERIFIED_COUPON_MESSAGE = "We couldn't check this code right now. It will be checked at checkout.";

/** A saved coupon's status for the signed-in cart (server-confirmed). `terms`
 *  are the code's own public terms (the shopper already holds the code); never
 *  anyone else's redemption data. `UNVERIFIED` = not checked (rate-limited). */
export type CartCouponStatus =
  | { code: string; applied: true; discount: number; terms: CouponPublicTerms }
  | {
      code: string;
      applied: false;
      reason: CouponFailReason | "UNVERIFIED";
      message: string;
      terms?: CouponPublicTerms;
    };

/**
 * Coupon part of the cart pricing preview (`previewOrderPricing`). Same rules as
 * checkout — it calls `validateCoupon` unchanged — plus one guard: a code that
 * is NOT a public offer shares `applyCoupon`'s rate limit (`limiters.checkout`,
 * key `coupon:<userId>`, 10/min). Without it the preview, which runs on every
 * cart change and returns failure reasons, would let a signed-in user probe
 * private codes (affiliate/support) far faster than the coupon box allows.
 * Public offers are already listed on /offers, so they're never throttled — a
 * shopper changing quantities with HEALTHY20 never hits the limit.
 *
 * Over the limit: no discount in the preview and a generic UNVERIFIED status —
 * identical for unknown and private codes. Checkout still validates the code
 * independently when the order is placed.
 */
export async function previewCouponStatus(args: {
  code: string;
  userId: string;
  subtotal: number;
  cart: { productIds: string[]; categoryIds: string[]; lines?: CouponLine[] };
  shippingFee: number;
}): Promise<{ discount: number; lineDiscounts?: number[]; status: CartCouponStatus }> {
  const code = args.code.trim().toUpperCase();

  const isPublicOffer = await prisma.coupon.findFirst({
    where: { code, isPublic: true, ownerUserId: null },
    select: { id: true },
  });
  if (!isPublicOffer) {
    const rl = await checkRateLimit(limiters.checkout, `coupon:${args.userId}`);
    if (!rl.success) {
      return {
        discount: 0,
        status: { code, applied: false, reason: "UNVERIFIED", message: UNVERIFIED_COUPON_MESSAGE },
      };
    }
  }

  const res = await validateCoupon(code, args.subtotal, args.userId, args.cart, {
    shippingFee: args.shippingFee,
  });
  if (res.ok) {
    return {
      discount: res.discount,
      lineDiscounts: res.lineDiscounts,
      status: {
        code: res.coupon.code,
        applied: true,
        discount: res.discount,
        terms: {
          type: res.coupon.type,
          value: res.coupon.value,
          maxDiscount: res.coupon.maxDiscount,
          minOrder: res.coupon.minOrder,
        },
      },
    };
  }
  return {
    discount: 0,
    status: {
      code,
      applied: false,
      reason: res.reason,
      message: res.error,
      ...(res.terms ? { terms: res.terms } : {}),
    },
  };
}
