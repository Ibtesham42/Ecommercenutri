import { addDays, getDay } from "date-fns";

/**
 * The single source of truth for the delivery promise shown to shoppers
 * (product page, AI cards, order success, shipping policy default, contact FAQ)
 * and in the admin "Shipping & returns" saved reply. Pure + client-safe.
 *
 * Business days are Monday–Friday. Public holidays are NOT excluded: there is
 * no holiday calendar, so none is assumed. Day 0 is the order date; counting
 * starts on the next working day.
 */
export const DELIVERY_WINDOW = { minBusinessDays: 3, maxBusinessDays: 7 } as const;

/** Working days by `Date#getDay()` index (0 = Sunday … 6 = Saturday). */
const WORKDAYS: ReadonlySet<number> = new Set([1, 2, 3, 4, 5]);

/** "3–7 business days" — use this wherever the window is written in words. */
export const DELIVERY_WINDOW_TEXT = `${DELIVERY_WINDOW.minBusinessDays}–${DELIVERY_WINDOW.maxBusinessDays} business days`;

export function isBusinessDay(date: Date): boolean {
  return WORKDAYS.has(getDay(date));
}

/** The date `n` working days after `date` (the start date itself never counts).
 *  Local calendar days, so month and year ends roll over naturally. */
export function addBusinessDays(date: Date, n: number): Date {
  let d = date;
  let left = Math.max(0, Math.floor(n));
  while (left > 0) {
    d = addDays(d, 1);
    if (isBusinessDay(d)) left--;
  }
  return d;
}

/** Earliest and latest estimated delivery dates for an order placed on `orderDate`.
 *  Call it in the browser so the dates follow the shopper's own calendar. */
export function deliveryDateRange(orderDate: Date): { from: Date; to: Date } {
  return {
    from: addBusinessDays(orderDate, DELIVERY_WINDOW.minBusinessDays),
    to: addBusinessDays(orderDate, DELIVERY_WINDOW.maxBusinessDays),
  };
}
