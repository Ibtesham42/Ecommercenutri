import { describe, it, expect } from "vitest";
import { format } from "date-fns";
import {
  addBusinessDays,
  deliveryDateRange,
  isBusinessDay,
  DELIVERY_WINDOW,
  DELIVERY_WINDOW_TEXT,
} from "@/lib/delivery";

// Local-calendar dates (month is 0-based): new Date(2026, 11, 1) = Tue 1 Dec 2026.
const d = (y: number, m: number, day: number, h = 12) => new Date(y, m - 1, day, h);
const fmt = (x: Date) => format(x, "EEE d MMM yyyy");
const range = (order: Date) => {
  const r = deliveryDateRange(order);
  return [fmt(r.from), fmt(r.to)];
};

describe("delivery window wording", () => {
  it("is 3–7 business days", () => {
    expect(DELIVERY_WINDOW).toEqual({ minBusinessDays: 3, maxBusinessDays: 7 });
    expect(DELIVERY_WINDOW_TEXT).toBe("3–7 business days");
  });
});

describe("isBusinessDay — Monday to Friday only", () => {
  it("counts Mon–Fri and excludes Saturday and Sunday", () => {
    // Sun 29 Nov – Sat 5 Dec 2026.
    const week = [d(2026, 11, 29), d(2026, 11, 30), d(2026, 12, 1), d(2026, 12, 2), d(2026, 12, 3), d(2026, 12, 4), d(2026, 12, 5)];
    expect(week.map((x) => format(x, "EEE"))).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    expect(week.map(isBusinessDay)).toEqual([false, true, true, true, true, true, false]);
  });
});

describe("addBusinessDays", () => {
  it("never counts the start date itself", () => {
    expect(fmt(addBusinessDays(d(2026, 12, 1), 1))).toBe("Wed 2 Dec 2026");
  });
  it("skips the weekend", () => {
    expect(fmt(addBusinessDays(d(2026, 12, 4), 1))).toBe("Mon 7 Dec 2026"); // Fri → Mon
  });
  it("0 days returns the same date", () => {
    expect(fmt(addBusinessDays(d(2026, 12, 1), 0))).toBe("Tue 1 Dec 2026");
  });
  it("keeps the time of day", () => {
    expect(addBusinessDays(d(2026, 12, 1, 23), 3).getHours()).toBe(23);
  });
});

describe("deliveryDateRange — order day is day 0, counting starts the next working day", () => {
  it("Tuesday order", () => expect(range(d(2026, 12, 1))).toEqual(["Fri 4 Dec 2026", "Thu 10 Dec 2026"]));
  it("Monday order", () => expect(range(d(2026, 11, 30))).toEqual(["Thu 3 Dec 2026", "Wed 9 Dec 2026"]));
  it("Friday order", () => expect(range(d(2026, 12, 4))).toEqual(["Wed 9 Dec 2026", "Tue 15 Dec 2026"]));
  it("Saturday order", () => expect(range(d(2026, 12, 5))).toEqual(["Wed 9 Dec 2026", "Tue 15 Dec 2026"]));
  it("Sunday order", () => expect(range(d(2026, 12, 6))).toEqual(["Wed 9 Dec 2026", "Tue 15 Dec 2026"]));
  it("late-night order still counts from that calendar day", () =>
    expect(range(d(2026, 12, 1, 23))).toEqual(["Fri 4 Dec 2026", "Thu 10 Dec 2026"]));

  it("crosses a month end", () => expect(range(d(2026, 10, 29))).toEqual(["Tue 3 Nov 2026", "Mon 9 Nov 2026"]));
  it("crosses a year end", () => expect(range(d(2026, 12, 28))).toEqual(["Thu 31 Dec 2026", "Wed 6 Jan 2027"]));
  it("crosses February in a leap year", () =>
    expect(range(d(2028, 2, 25))).toEqual(["Wed 1 Mar 2028", "Tue 7 Mar 2028"]));

  it("for every day of a year: both ends are working days, in order, exactly 3 and 7 working days out", () => {
    for (let i = 0; i < 366; i++) {
      const order = new Date(2026, 0, 1 + i, 12);
      const { from, to } = deliveryDateRange(order);
      expect(isBusinessDay(from)).toBe(true);
      expect(isBusinessDay(to)).toBe(true);
      expect(from.getTime()).toBeLessThan(to.getTime());
      for (const [end, n] of [[from, 3], [to, 7]] as const) {
        let count = 0;
        for (let x = new Date(order); ; ) {
          x = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1, 12);
          if (isBusinessDay(x)) count++;
          if (x.toDateString() === end.toDateString()) break;
        }
        expect(count).toBe(n);
      }
    }
  });
});
