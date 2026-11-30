"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";
import { useCart } from "@/lib/store/cart";
import { trackClient } from "@/components/storefront/behavior-tracker";
import { effectivePrice } from "@/lib/format";
import { sizeLabelUnlessInName } from "@/lib/product-card";
import { cn } from "@/lib/utils";
import type { ProductCardData } from "@/lib/queries/products";

/**
 * One-tap "Add" on a product card. Picks the default (or first in-stock) variant
 * and adds it to the cart, mirroring exactly what `product-purchase.tsx` does —
 * same `useCart().addItem` + `trackClient` + toast. No new server logic; prices
 * are still re-priced authoritatively at checkout (`previewOrderPricing`).
 */
export function QuickAddButton({
  product,
  className,
}: {
  product: ProductCardData;
  className?: string;
}) {
  const addItem = useCart((s) => s.addItem);
  const router = useRouter();

  const variant =
    product.variants.find((v) => v.isDefault && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants.find((v) => v.isDefault) ??
    product.variants[0];
  const outOfStock = !variant || product.variants.every((v) => v.stock <= 0);

  function add() {
    if (!variant) return;
    addItem(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0]?.url ?? null,
        weightLabel: variant.weightLabel,
        price: effectivePrice(variant.price, variant.discountPrice),
        mrp: variant.price,
        maxStock: variant.stock,
      },
      1,
    );
    trackClient({ type: "CART_ADD", productId: product.id });
    const size = sizeLabelUnlessInName(product.name, variant.weightLabel);
    toast.success(`Added ${product.name}${size ? ` (${size})` : ""} to cart`, {
      action: { label: "View cart", onClick: () => router.push("/cart") },
    });
  }

  return (
    <AddToCartButton
      onAdd={add}
      disabled={outOfStock}
      label={outOfStock ? "Sold out" : "Add"}
      addedLabel="Added"
      srContext={product.name}
      icon={outOfStock ? "none" : "plus"}
      variant={outOfStock ? "outline" : "default"}
      size="sm"
      iconClassName="size-3.5 max-[359px]:hidden"
      className={cn(
        // Filled indigo — the one action every card exists for, easy to find.
        // 44px tall on touch, 36px where there's a precise pointer.
        "h-11 w-full gap-1.5 rounded-md px-4 text-[13px] font-semibold sm:w-auto [@media(hover:hover)_and_(pointer:fine)]:h-9",
        outOfStock
          ? "border-border bg-transparent text-muted-foreground disabled:opacity-100"
          : "border-primary bg-primary text-primary-foreground hover:border-primary hover:bg-primary/90 hover:text-primary-foreground",
        className,
      )}
    />
  );
}
