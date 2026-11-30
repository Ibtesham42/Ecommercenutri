/** Browser event announcing the shopper's wishlist size after a confirmed
 *  change (detail: the new absolute count — never a +1/-1 delta, so it can't
 *  double-count with a server refresh of the same change). Client-safe. */
export const WISHLIST_CHANGE_EVENT = "nutriyet:wishlist-change";

export function announceWishlistCount(count: number) {
  window.dispatchEvent(new CustomEvent<number>(WISHLIST_CHANGE_EVENT, { detail: count }));
}
