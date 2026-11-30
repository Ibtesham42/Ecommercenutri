"use client";

import { useCart } from "@/lib/store/cart";
import { useHydrated } from "@/lib/use-hydrated";

/** Renders its (server-rendered) children only once the persisted cart is
 *  known to be empty — generic suggestions for an empty cart, while a cart
 *  with items gets the cart-aware cross-sell instead (never both). */
export function WhenCartEmpty({ children }: { children: React.ReactNode }) {
  const empty = useCart((s) => s.items.length === 0);
  const hydrated = useHydrated();
  return hydrated && empty ? <>{children}</> : null;
}
