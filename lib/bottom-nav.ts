/**
 * Routes that render their own sticky action bar at the bottom of the screen
 * (product detail, cart, checkout), where the phone tab bar steps aside. Shared
 * by the tab bar and the header, which shows its own search button on exactly
 * these routes so search stays one tap away everywhere (never twice).
 */
export function hasOwnBottomBar(pathname: string): boolean {
  const onProductDetail = pathname.startsWith("/products/") && pathname !== "/products";
  return onProductDetail || pathname === "/cart" || pathname.startsWith("/checkout");
}
