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
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = buildMetadata({
  title: "Your cart",
  path: "/cart",
  noindex: true,
});

export default async function CartPage() {
  const [settings, publicCoupons, tree, assurances, user] = await Promise.all([
    getPricingSettings(),
    getPublicCoupons(),
    getCategoryTree(),
    getAssurances(),
    getCurrentUser(),
  ]);
  const categories = tree
    .filter((c) => c._count.products + c.children.reduce((n, ch) => n + ch._count.products, 0) > 0)
    .map((c) => ({ slug: c.slug, name: c.name, image: c.image }));
  return (
    <div className="shop-container pt-6 pb-28 sm:pt-8 lg:pb-24">
      {/* Phones: a one-line heading — the eyebrow repeats the title and costs
          the first screen ~50px of cart. */}
      <header className="mb-4 sm:mb-8">
        <p className="eyebrow max-sm:hidden">Cart</p>
        <h1 className="font-heading text-[1.75rem] leading-tight text-foreground sm:mt-3 sm:text-title">Your cart</h1>
      </header>
      <CartView
        settings={settings}
        publicCoupons={publicCoupons.slice(0, 2).map((c) => ({
          code: c.code,
          type: c.type,
          value: c.value,
          maxDiscount: c.maxDiscount,
          minOrder: c.minOrder,
        }))}
        categories={categories}
        assurances={assurances}
        signedIn={Boolean(user)}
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
