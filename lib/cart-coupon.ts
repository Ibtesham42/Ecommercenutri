/**
 * Coupon hand-off between the cart and checkout (client-safe, session-scoped).
 * The cart only *carries* the code; checkout applies it through its existing
 * `applyCoupon` flow and the server re-validates it when the order is placed,
 * so coupon rules live in one place.
 */
const KEY = "nut_cart_coupon";

export function readCartCoupon(): string | null {
  try {
    const v = sessionStorage.getItem(KEY)?.trim();
    return v ? v.toUpperCase().slice(0, 40) : null;
  } catch {
    return null;
  }
}

export function saveCartCoupon(code: string | null): void {
  try {
    if (code) sessionStorage.setItem(KEY, code.trim().toUpperCase().slice(0, 40));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode — the shopper can still type it at checkout */
  }
}
