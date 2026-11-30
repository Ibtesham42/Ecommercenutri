import type { Metadata } from "next";
import { CartView } from "@/components/storefront/cart-view";
import { CartCrossSell } from "@/components/storefront/cart-cross-sell";
import { RecommendedProducts } from "@/components/storefront/recommended-products";
import { RecentlyViewed } from "@/components/storefront/recently-viewed";
import { buildMetadata } from "@/lib/seo";
import { getPricingSettings } from "@/lib/queries/settings";
import { getPublicCoupons } from "@/lib/queries/offers";
import { getCategoryTree } from "@/lib/queries/catalog";
import { WhenCartEmpty } from "@/components/storefront/cart/when-cart-empty";
import { getAssurances } from "@/lib/assurances";

export const metadata: Metadata = buildMetadata({
  title: "Your cart",
  path: "/cart",
  noindex: true,
});

export default async function CartPage() {
  const [settings, publicCoupons, tree, assurances] = await Promise.all([
    getPricingSettings(),
    getPublicCoupons(),
    getCategoryTree(),
    getAssurances(),
  ]);
  const categories = tree
    .filter((c) => c._count.products + c.children.reduce((n, ch) => n + ch._count.products, 0) > 0)
    .map((c) => ({ slug: c.slug, name: c.name, image: c.image }));
  return (
    <div className="shop-container pt-6 pb-28 sm:pt-8 lg:pb-24">
      <header className="mb-6 sm:mb-8">
        <p className="eyebrow">Cart</p>
        <h1 className="mt-2 font-heading text-title text-foreground sm:mt-3">Your cart</h1>
      </header>
      <CartView
        settings={settings}
        publicCoupons={publicCoupons.slice(0, 2).map((c) => ({
          code: c.code,
          type: c.type,
          value: c.value,
        }))}
        categories={categories}
        assurances={assurances}
      />

      <div className="mt-16 space-y-16 lg:mt-24 lg:space-y-24">
        <CartCrossSell />
        <WhenCartEmpty>
          <RecommendedProducts title="You might like" layout="rail" />
        </WhenCartEmpty>
        <RecentlyViewed />
      </div>
    </div>
  );
}
