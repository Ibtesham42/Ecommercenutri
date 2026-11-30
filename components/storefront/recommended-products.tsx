import { getRecommendations } from "@/lib/ai/recommendations";
import { getCurrentUser } from "@/lib/auth";
import { getWishlistProductIds } from "@/lib/queries/wishlist";
import { ProductGrid, ProductRail } from "@/components/storefront/product-card";
import { SectionHeading } from "@/components/storefront/section-heading";

/** Server component: a personalized (or best-seller) recommendation strip.
 *  Renders nothing when there are no recommendations to show — so callers
 *  can render it unconditionally (signed-in or guest) without risking an
 *  empty, padded wrapper. */
export async function RecommendedProducts({
  title = "Recommended for you",
  subtitle,
  excludeProductIds,
  limit = 4,
  layout = "grid",
  className,
}: {
  title?: string;
  subtitle?: string;
  excludeProductIds?: string[];
  limit?: number;
  /** "rail": a swipeable row on phones (the homepage, where 2-up grids already
   *  carry Best sellers) — desktop still shows the cards side by side. */
  layout?: "grid" | "rail";
  className?: string;
}) {
  const user = await getCurrentUser();
  const [products, wishlistIds] = await Promise.all([
    getRecommendations({ userId: user?.id, excludeProductIds, limit }),
    getWishlistProductIds(),
  ]);

  if (products.length === 0) return null;

  return (
    <section className={className}>
      <SectionHeading title={title} subtitle={subtitle} />
      {layout === "rail" ? (
        <ProductRail products={products} wishlistedIds={wishlistIds} />
      ) : (
        <ProductGrid products={products} wishlistedIds={wishlistIds} />
      )}
    </section>
  );
}
