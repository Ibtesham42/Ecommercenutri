import { formatPrice } from "@/lib/format";
import { couponValueLabel, type CouponTerms } from "@/lib/coupon-label";

/**
 * Cart coupon messaging — pure + client-safe. The server (`lib/coupons.ts#
 * validateCoupon`) stays the only authority on whether a code applies; this only
 * decides what the cart SAYS, from the coupon's real terms. Amounts in paise.
 */

type ShippingRule = { freeShippingEnabled: boolean; freeShippingThreshold: number };

/**
 * Product value (paise) the shopper still has to add before the coupon's
 * minimum is met, using the server's rule: eligible when
 * `subtotal + delivery charge (before discount) >= minOrder`.
 *
 * Adding items can cross the free-delivery threshold, after which delivery is
 * ₹0 and only the subtotal counts — e.g. a ₹99 cart with ₹30 delivery needs
 * ₹400 more (to ₹499, which then ships free), not ₹370. 0 = already eligible.
 */
export function couponShortfall(
  minOrder: number | null | undefined,
  subtotal: number,
  shippingCharge: number,
  rule: ShippingRule,
): number {
  if (!minOrder || minOrder <= 0) return 0;
  const charge = Math.max(0, shippingCharge);
  if (subtotal + charge >= minOrder) return 0;
  // Keep today's delivery charge…
  let target = minOrder - charge;
  // …unless reaching that subtotal makes delivery free: then the subtotal alone must reach the minimum.
  if (rule.freeShippingEnabled && rule.freeShippingThreshold > 0 && target >= rule.freeShippingThreshold) {
    target = Math.max(target, minOrder);
  }
  return Math.max(0, target - subtotal);
}

/** The signed-in cart's server-confirmed status for the saved code. */
export type ServerCouponStatus =
  | { code: string; applied: true; discount: number; terms: CouponTerms }
  | { code: string; applied: false; reason: string; message: string; terms?: CouponTerms };

export type CouponMessage = {
  tone: "applied" | "info" | "error" | "pending";
  text: string;
};

/**
 * What the cart says about a saved code. A code is NEVER described as applied
 * unless the server priced a discount for this exact cart.
 */
export function cartCouponMessage(input: {
  code: string;
  signedIn: boolean;
  /** Public terms for this code, when it's one of the store's public offers. */
  publicTerms: CouponTerms | null;
  /** Signed in only: the server's verdict for the CURRENT cart, or null while pending. */
  server: ServerCouponStatus | null;
  /** Signed in only: the pricing request for the CURRENT cart failed (network/server). */
  failed?: boolean;
  subtotal: number;
  shippingCharge: number;
  rule: ShippingRule;
}): CouponMessage {
  const { code, signedIn, publicTerms, server, failed, subtotal, shippingCharge, rule } = input;
  const unverified: CouponMessage = { tone: "info", text: `Couldn't check ${code} — it will be checked at checkout.` };

  const unlock = (terms: CouponTerms): CouponMessage | null => {
    const short = couponShortfall(terms.minOrder, subtotal, shippingCharge, rule);
    return short > 0
      ? { tone: "info", text: `Add ${formatPrice(short)} more to unlock ${couponValueLabel(terms)} with ${code}.` }
      : null;
  };

  if (!signedIn) {
    if (!publicTerms) {
      return { tone: "info", text: `We'll check ${code} at checkout after you sign in.` };
    }
    return (
      unlock(publicTerms) ?? {
        tone: "info",
        text: `${couponValueLabel(publicTerms)} with ${code} is available. Sign in to apply your discount.`,
      }
    );
  }

  if (!server) return failed ? unverified : { tone: "pending", text: `Checking ${code}…` };
  // Not checked (private code over the rate limit): say nothing about the code.
  if (!server.applied && server.reason === "UNVERIFIED") return unverified;

  if (server.applied) {
    return { tone: "applied", text: `${code} · ${formatPrice(server.discount)} OFF applied` };
  }
  if (server.reason === "MIN_ORDER") {
    const terms = server.terms ?? publicTerms;
    const hint = terms ? unlock(terms) : null;
    if (hint) return hint;
  }
  if (server.reason === "ALREADY_USED") {
    return { tone: "error", text: `You've already used ${code}.` };
  }
  return { tone: "error", text: server.message || `${code} can't be used on this cart.` };
}
