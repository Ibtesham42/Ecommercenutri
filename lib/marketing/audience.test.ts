import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
const groupBy = vi.fn();
const count = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: { order: { groupBy: (a: unknown) => groupBy(a) }, user: { count: (a: unknown) => count(a) } },
}));

const { countAudience } = await import("@/lib/marketing/audience");

// Live-order groups: u1 one order ₹300, u2 two orders ₹900, u3 one order ₹2,500.
const GROUPS = [
  { userId: "u1", _count: { _all: 1 }, _sum: { total: 30_000 } },
  { userId: "u2", _count: { _all: 2 }, _sum: { total: 90_000 } },
  { userId: "u3", _count: { _all: 1 }, _sum: { total: 250_000 } },
];
const whereOf = () => count.mock.calls.at(-1)![0].where;

describe("segment refinements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    groupBy.mockResolvedValue(GROUPS);
    count.mockResolvedValue(0);
  });

  it("counts only live orders (cancelled / refunded / returned never make a buyer)", async () => {
    await countAudience("CUSTOMERS", { buyerType: "first" });
    expect(groupBy.mock.calls[0][0].where.status.notIn).toEqual(["CANCELLED", "REFUNDED", "RETURNED"]);
  });
  it("first-time = exactly one order", async () => {
    await countAudience("CUSTOMERS", { buyerType: "first" });
    expect(whereOf().id.in).toEqual(["u1", "u3"]);
  });
  it("repeat = two or more orders", async () => {
    await countAudience("CUSTOMERS", { buyerType: "repeat" });
    expect(whereOf().id.in).toEqual(["u2"]);
  });
  it("high-value = lifetime spend at or above the threshold (paise)", async () => {
    await countAudience("CUSTOMERS", { buyerType: "high", minSpend: 90_000 });
    expect(whereOf().id.in).toEqual(["u2", "u3"]);
  });
  it("an empty match never widens to everyone", async () => {
    groupBy.mockResolvedValue([]);
    await countAudience("CUSTOMERS", { buyerType: "repeat" });
    expect(whereOf().id.in).toEqual(["__none__"]);
  });
  it("plain CUSTOMERS keeps the original 'has ordered' rule", async () => {
    await countAudience("CUSTOMERS", {});
    expect(whereOf().orders).toEqual({ some: {} });
    expect(groupBy).not.toHaveBeenCalled();
  });
  it("ALL_USERS can be narrowed to recent sign-ups who never ordered", async () => {
    await countAudience("ALL_USERS", { joinedWithinDays: 14, neverOrdered: true });
    const w = whereOf();
    expect(w.orders).toEqual({ none: {} });
    expect(w.createdAt.gte).toBeInstanceOf(Date);
    expect(Date.now() - w.createdAt.gte.getTime()).toBeGreaterThan(13.9 * 86_400_000);
    expect(w.role).toBe("USER");
    expect(w.isActive).toBe(true);
  });
});
