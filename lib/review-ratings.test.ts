import { describe, it, expect, vi, beforeEach } from "vitest";

const aggregate = vi.fn();
const updateMany = vi.fn();
const findMany = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    review: { aggregate: (...a: unknown[]) => aggregate(...a), findMany: (...a: unknown[]) => findMany(...a) },
    product: { updateMany: (...a: unknown[]) => updateMany(...a) },
  },
}));

import { productIdsReviewedBy, recomputeProductRatings } from "@/lib/review-ratings";

describe("recomputeProductRatings", () => {
  beforeEach(() => {
    aggregate.mockReset();
    updateMany.mockReset();
    findMany.mockReset();
  });

  it("zeroes a product whose reviews are gone (the stale 5.0 (1) case)", async () => {
    aggregate.mockResolvedValue({ _avg: { rating: null }, _count: 0 });
    updateMany.mockResolvedValue({ count: 1 });
    expect(await recomputeProductRatings(["p1"])).toBe(1);
    expect(aggregate).toHaveBeenCalledWith({
      where: { productId: "p1", isApproved: true },
      _avg: { rating: true },
      _count: true,
    });
    expect(updateMany.mock.calls[0][0]).toMatchObject({
      where: { id: "p1", NOT: { ratingAvg: 0, ratingCount: 0 } },
      data: { ratingAvg: 0, ratingCount: 0 },
    });
  });

  it("counts only approved reviews and de-duplicates ids", async () => {
    aggregate.mockResolvedValue({ _avg: { rating: 4.5 }, _count: 2 });
    updateMany.mockResolvedValue({ count: 0 });
    expect(await recomputeProductRatings(["p1", "p1"])).toBe(0);
    expect(aggregate).toHaveBeenCalledTimes(1);
    expect(updateMany.mock.calls[0][0].data).toEqual({ ratingAvg: 4.5, ratingCount: 2 });
  });

  it("finds the products a set of users reviewed (none for no users)", async () => {
    expect(await productIdsReviewedBy([])).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
    findMany.mockResolvedValue([{ productId: "p1" }, { productId: "p2" }]);
    expect(await productIdsReviewedBy(["u1"])).toEqual(["p1", "p2"]);
  });
});
