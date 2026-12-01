import { prisma } from "@/lib/prisma";

/**
 * Recompute products' displayed rating (`Product.ratingAvg` / `ratingCount`) from
 * their APPROVED reviews. The storefront, product cards and Product JSON-LD all
 * read these denormalised columns, so every path that removes or hides reviews
 * must call this — including user deletion, where reviews go by FK cascade and no
 * review code runs. A product with no approved reviews shows no rating at all.
 */
export async function recomputeProductRatings(productIds: readonly string[]): Promise<number> {
  let changed = 0;
  for (const productId of new Set(productIds)) {
    const agg = await prisma.review.aggregate({
      where: { productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });
    const res = await prisma.product.updateMany({
      where: {
        id: productId,
        // Skip rows that are already correct (no write, no cache invalidation).
        NOT: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count },
      },
      data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count },
    });
    changed += res.count;
  }
  return changed;
}

/** Product ids that have reviews written by these users (call BEFORE deleting them). */
export async function productIdsReviewedBy(userIds: readonly string[]): Promise<string[]> {
  if (userIds.length === 0) return [];
  const rows = await prisma.review.findMany({
    where: { userId: { in: [...userIds] } },
    select: { productId: true },
    distinct: ["productId"],
  });
  return rows.map((r) => r.productId);
}
