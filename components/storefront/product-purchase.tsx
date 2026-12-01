"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Minus, Plus, Package, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";
import { ProductPrice } from "@/components/storefront/product-price";
import { WishlistButton } from "@/components/storefront/wishlist-button";
import { useVariantSelection } from "@/components/storefront/variant-selection";
import { deliveryDateRange, DELIVERY_WINDOW_TEXT } from "@/lib/delivery";
import { useViewportPosition } from "@/components/storefront/use-viewport-position";
import { useCart } from "@/lib/store/cart";
import { trackClient } from "@/components/storefront/behavior-tracker";
import { emitViewItem } from "@/lib/tracking";
import { formatPrice, discountPercent, effectivePrice } from "@/lib/format";
import { LOW_STOCK_THRESHOLD, sizeLabelUnlessInName } from "@/lib/product-card";
import { ProductPhoto } from "@/components/storefront/product-photo";
import {
  gstWithin,
  resolveGstRate,
  resolveDeliveryCharge,
  PRICING_DEFAULTS,
  type PricingSettings,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { BuyingAssurances } from "@/components/storefront/buying-assurances";
import type { Assurances } from "@/lib/assurances";

type Variant = {
  id: string;
  weightLabel: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  sku?: string | null;
  badge?: string | null;
  /** Variant photo set; [0] is the cover (falls back to the product image). */
  images?: string[];
};

type Highlight = { label: string; value: string };

/** Service facts only (no product-quality claims — those live per product). */
const trustPoints = ["Secure payments via Razorpay", "Pan-India delivery", "Easy returns"];

const noSubscribe = () => () => {};
const deliveryWindow = () => {
  const { from, to } = deliveryDateRange(new Date());
  return `${format(from, "EEE, d MMM")} – ${format(to, "EEE, d MMM")}`;
};

/** The estimated delivery window in the shopper's own timezone. Client-only
 *  (null on the server and during hydration): rendering `new Date()` on both
 *  sides mismatched whenever the server's UTC date differed from the
 *  browser's — every night 00:00–05:30 IST (React #418). */
function useDeliveryWindow() {
  return useSyncExternalStore(noSubscribe, deliveryWindow, () => null);
}

const stepBtn =
  "grid h-12 w-11 place-items-center text-foreground/80 transition-colors hover:text-foreground disabled:text-muted-foreground/40 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs";

/**
 * The buy box below the title: price, size, quantity + Add to cart (the
 * primary, solid forest action), Buy now, wishlist, then delivery and trust
 * notes. Also owns the mobile/tablet sticky bar.
 */
export function ProductPurchase({
  productId,
  slug,
  name,
  image,
  variants,
  wishlisted,
  highlights = [],
  gstRate = null,
  deliveryCharge = null,
  settings = PRICING_DEFAULTS,
  assurances,
}: {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  variants: Variant[];
  wishlisted?: boolean;
  highlights?: Highlight[];
  gstRate?: number | null;
  deliveryCharge?: number | null;
  settings?: PricingSettings;
  /** The store's real terms (COD, returns, WhatsApp) — replaces the generic trust line. */
  assurances?: Assurances;
}) {
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);
  const sizeLabelId = useId();
  const delivery = useDeliveryWindow();

  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  // Selection lives in the shared PDP context when present (so the gallery,
  // description and nutrition islands switch with it); local state otherwise.
  const selection = useVariantSelection();
  const [localVariantId, setLocalVariantId] = useState(firstAvailable?.id);
  const variantId = selection?.variantId ?? localVariantId;
  const setVariantId = (id: string) =>
    selection ? selection.setVariantId(id) : setLocalVariantId(id);
  const [qty, setQty] = useState(1);

  // The sticky bar shows whenever the inline actions are off-screen (below lg):
  // on a phone the photo fills the first screen, so price + Add would otherwise
  // be a scroll away on arrival; it steps aside while the buy box is in view.
  const actionsRef = useRef<HTMLDivElement>(null);
  const showSticky = useViewportPosition(actionsRef) !== "visible";

  // Consent-gated GA4 view_item / Meta ViewContent, once per product page.
  const viewSent = useRef<string | null>(null);
  useEffect(() => {
    if (!firstAvailable || viewSent.current === productId) return;
    viewSent.current = productId;
    emitViewItem({
      id: firstAvailable.id,
      name,
      variant: firstAvailable.weightLabel,
      price: effectivePrice(firstAvailable.price, firstAvailable.discountPrice),
      quantity: 1,
    });
  }, [productId, firstAvailable, name]);

  const variant = variants.find((v) => v.id === variantId) ?? firstAvailable;
  const price = variant ? effectivePrice(variant.price, variant.discountPrice) : 0;
  const off = variant ? discountPercent(variant.price, variant.discountPrice) : null;
  const savings = variant && off ? variant.price - price : 0;
  const outOfStock = !variant || variant.stock <= 0;
  const maxQty = Math.min(variant?.stock ?? 1, 10);
  const lineTotal = price * qty;
  const effectiveGstRate = resolveGstRate(gstRate, settings);
  const gstAmount = gstWithin(lineTotal, effectiveGstRate);
  const effectiveDelivery = resolveDeliveryCharge(deliveryCharge, settings);
  const freeShipping =
    settings.freeShippingEnabled &&
    settings.freeShippingThreshold > 0 &&
    lineTotal >= settings.freeShippingThreshold;
  const lowStock = variant && variant.stock > 0 && variant.stock <= LOW_STOCK_THRESHOLD ? variant.stock : null;

  function add(viaBuyNow = false) {
    if (!variant) return;
    addItem(
      {
        variantId: variant.id,
        productId,
        slug,
        name,
        // The variant's own cover when it has one — the cart line then shows
        // exactly what the shopper picked.
        image: variant.images?.[0] ?? image,
        weightLabel: variant.weightLabel,
        price,
        mrp: variant.price,
        maxStock: variant.stock,
        gstRate,
        deliveryCharge,
      },
      qty,
    );
    trackClient({ type: "CART_ADD", productId });
    const size = sizeLabelUnlessInName(name, variant.weightLabel);
    toast.success(
      `Added ${qty} × ${name}${size ? ` (${size})` : ""} to cart`,
      viaBuyNow ? undefined : { action: { label: "View cart", onClick: () => router.push("/cart") } },
    );
  }

  function buyNow() {
    add(true);
    router.push("/cart");
  }

  // Solid forest primary. Explicit text colour: AddToCartButton's "added"
  // state would otherwise tint the label primary — invisible on a primary fill.
  const addClass =
    "h-12 gap-2 rounded-xs border-transparent text-[15px] font-semibold text-primary-foreground";
  const buyClass =
    "h-12 rounded-xs border-foreground bg-transparent text-[15px] font-medium text-foreground hover:bg-foreground hover:text-background";

  return (
    <div>
      {/* Buy box: unboxed, set off from the intro by a hairline. */}
      <div className="mt-5 border-t border-border pt-5">
      {/* Price */}
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <ProductPrice size="xl" price={price} mrp={variant?.price} off={off} />
          {variant?.badge && (
            <span
              key={variant.id}
              className="rounded-xs bg-oat px-2 py-1 text-xs font-medium text-oat-foreground motion-safe:animate-fade-in"
            >
              {variant.badge}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {effectiveGstRate > 0
            ? `Incl. ${effectiveGstRate}% GST (${formatPrice(gstAmount)})`
            : "Inclusive of all taxes"}
          {savings > 0 && (
            <>
              {" · "}
              <span className="text-foreground">You save {formatPrice(savings * qty)}</span>
            </>
          )}
        </p>
      </div>

      {/* Size */}
      <div className="mt-6" role="group" aria-labelledby={sizeLabelId}>
        <p id={sizeLabelId} className="text-sm font-medium">
          Size <span className="font-normal text-muted-foreground">· {variant?.weightLabel}</span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {variants.map((v) => {
            const isActive = v.id === variant?.id;
            const disabled = v.stock <= 0;
            const vPrice = effectivePrice(v.price, v.discountPrice);
            return (
              <button
                key={v.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setVariantId(v.id);
                  setQty(1);
                }}
                aria-pressed={isActive}
                className={cn(
                  "flex min-h-14 min-w-[6.75rem] flex-col items-start justify-center rounded-lg border px-4 py-2 text-left transition-[color,background-color,border-color] outline-none focus-visible:ring-2 focus-visible:ring-ring [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.98]",
                  // Selected = the brand ink: indigo border + wash, so the pick reads at a glance.
                  isActive
                    ? "border-primary bg-brand-wash ring-1 ring-primary"
                    : "border-border bg-card hover:border-primary/40",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span className={cn("text-sm font-semibold", isActive && "text-primary")}>{v.weightLabel}</span>
                <span className={cn("text-xs tabular-nums text-muted-foreground", disabled && "line-through")}>
                  {disabled ? "Sold out" : formatPrice(vPrice)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity + actions */}
      <div ref={actionsRef} className="mt-6 space-y-2.5">
        <div className="flex gap-2.5">
          <div role="group" aria-label="Quantity" className="flex shrink-0 items-center rounded-xs border border-input bg-background">
            <button
              type="button"
              className={stepBtn}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1 || outOfStock}
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center text-[15px] font-medium tabular-nums" aria-live="polite">
              <span className="sr-only">Quantity </span>
              {qty}
            </span>
            <button
              type="button"
              className={stepBtn}
              onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              disabled={qty >= maxQty || outOfStock}
              aria-label="Increase quantity"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <AddToCartButton
            onAdd={add}
            disabled={outOfStock}
            label={outOfStock ? "Out of stock" : "Add to cart"}
            variant="default"
            iconClassName="size-4 max-[359px]:hidden"
            className={cn(addClass, "flex-1")}
          />
          <WishlistButton
            productId={productId}
            initial={wishlisted}
            className="size-12 shrink-0 rounded-xs border border-input bg-background hover:bg-oat"
          />
        </div>
        <Button variant="outline" className={cn(buyClass, "w-full")} onClick={buyNow} disabled={outOfStock}>
          Buy now
        </Button>
        {lowStock && <p className="text-sm text-muted-foreground">Only {lowStock} left</p>}
      </div>
      </div>

      {/* Delivery */}
      <ul className="mt-6 divide-y divide-border border-y border-border text-sm">
        <li className="flex items-start gap-3 py-3.5">
          <Truck aria-hidden className="mt-0.5 size-4 shrink-0 text-sage-deep" strokeWidth={1.75} />
          <p>
            <span className="font-medium">{delivery ? `Get it ${delivery}` : `Delivery in ${DELIVERY_WINDOW_TEXT}`}</span>
            <span className="block text-xs text-muted-foreground">
              Usually delivered in {DELIVERY_WINDOW_TEXT} across India.
            </span>
          </p>
        </li>
        <li className="flex items-start gap-3 py-3.5">
          <Package aria-hidden className="mt-0.5 size-4 shrink-0 text-sage-deep" strokeWidth={1.75} />
          <p>
            {freeShipping || effectiveDelivery === 0 ? (
              <>
                <span className="font-medium text-primary">
                  {effectiveDelivery === 0 && !freeShipping
                    ? "Free Delivery on this product."
                    : "Free Delivery on this order."}
                </span>
                {freeShipping && effectiveDelivery > 0 && (
                  <span className="block text-xs text-muted-foreground">
                    You save {formatPrice(effectiveDelivery)} on shipping.
                  </span>
                )}
              </>
            ) : settings.freeShippingEnabled && settings.freeShippingThreshold > 0 ? (
              <>
                <span className="font-medium">
                  Delivery {formatPrice(effectiveDelivery)} · free over{" "}
                  {formatPrice(settings.freeShippingThreshold)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  Add {formatPrice(settings.freeShippingThreshold - lineTotal)} more to
                  qualify for free delivery.
                </span>
              </>
            ) : (
              <span className="font-medium">Delivery {formatPrice(effectiveDelivery)}</span>
            )}
          </p>
        </li>
      </ul>

      {/* Nutrition highlights — read as a spec line, not badges. */}
      {highlights.length > 0 && (
        <dl className="grid grid-cols-3 divide-x divide-border border-b border-border">
          {highlights.map((h) => (
            <div key={h.label} className="min-w-0 px-3 py-3 first:pl-0">
              <dt className="truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{h.label}</dt>
              <dd className="mt-0.5 truncate text-sm font-medium">{h.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {assurances ? (
        <BuyingAssurances assurances={assurances} productName={name} className="mt-5" />
      ) : (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-foreground/75">
          {trustPoints.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span aria-hidden className="size-1 rounded-full bg-gold" />
              {t}
            </li>
          ))}
        </ul>
      )}

      {variant?.sku && <p className="mt-4 text-xs text-muted-foreground/80">SKU {variant.sku}</p>}

      {/* Sticky add-to-cart bar (below lg) while the inline actions are off-screen. */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pt-3 transition-transform duration-300 motion-reduce:transition-none lg:hidden",
          showSticky ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        data-sticky-bar={showSticky ? "shown" : "hidden"}
        aria-hidden={!showSticky}
        inert={!showSticky}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2.5">
          {(variant?.images?.[0] ?? image) && (
            <span aria-hidden className="relative hidden h-12 w-9 shrink-0 overflow-hidden rounded-xs bg-(--tile) min-[400px]:block">
              <ProductPhoto src={variant?.images?.[0] ?? image ?? ""} alt="" sizes="36px" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[15px] font-semibold">{formatPrice(price)}</span>
              {off && variant ? (
                <s className="text-xs text-muted-foreground">
                  <span className="sr-only">MRP </span>
                  {formatPrice(variant.price)}
                </s>
              ) : null}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {name}
              {sizeLabelUnlessInName(name, variant?.weightLabel) && ` · ${variant?.weightLabel}`}
            </p>
          </div>
          <AddToCartButton
            onAdd={add}
            disabled={outOfStock}
            label={outOfStock ? "Sold out" : "Add"}
            variant="default"
            iconClassName="size-4"
            className="h-11 gap-1.5 rounded-xs border-transparent px-4 text-sm font-semibold text-primary-foreground"
          />
          <Button
            variant="outline"
            className="h-11 rounded-xs border-foreground/70 bg-transparent px-4 text-sm font-medium hover:bg-foreground hover:text-background"
            onClick={buyNow}
            disabled={outOfStock}
          >
            Buy now
          </Button>
        </div>
      </div>
    </div>
  );
}
