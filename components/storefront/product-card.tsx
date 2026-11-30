import Link from "next/link";
import { Star } from "lucide-react";
import { WishlistButton } from "@/components/storefront/wishlist-button";
import { ProductPhoto } from "@/components/storefront/product-photo";
import { QuickAddButton } from "@/components/storefront/quick-add-button";
import { QuickViewButton } from "@/components/storefront/quick-view-button";
import { ProductPrice } from "@/components/storefront/product-price";
import { Reveal } from "@/components/storefront/reveal";
import { ProductRailScroller } from "@/components/storefront/product-rail-scroller";
import { cn } from "@/lib/utils";
import {
  PRODUCT_FRAME_CLASS,
  PRODUCT_GRID_CLASS,
  bestSellerBadgeMeaningful,
  productCardView,
} from "@/lib/product-card";
import type { ProductCardData } from "@/lib/queries/products";

const BADGE_LABEL = { soldOut: "Sold out", bestSeller: "Bestseller" } as const;

/**
 * The storefront product card: a white card with a hairline border — a
 * portrait 3:4 photo on a quiet warm-neutral tile (adaptive fit: fills the
 * frame only when that trims background, never the pack; the tile only shows
 * beside very tall photos), one badge at most (haldi chip), then name → size
 * pill · rating → price beside a filled indigo "Add" (stacked on phones).
 * Phones (< sm) get a compact 2-up rhythm (tighter gaps, 40px "Add"); the 3:4
 * frame stays — a 4:5 one saved ~6px per product but showed the tall makhana
 * packshots whole with side margins instead of filling the frame.
 * `listOnMobile` turns it into a row below 360px, where two columns would
 * squeeze names and prices: photo left, details right, full-width "Add".
 * The name link is stretched over the whole card (one tab stop to the PDP);
 * wishlist, quick view and add-to-cart sit above it on their own layer.
 */
export function ProductCard({
  product,
  wishlisted,
  priority,
  showBestSellerBadge = true,
  listOnMobile = false,
}: {
  product: ProductCardData;
  wishlisted?: boolean;
  /** LCP hint for cards likely visible above the fold (first homepage section only). */
  priority?: boolean;
  /** Off inside a "Best sellers" section, where the badge would repeat on every card. */
  showBestSellerBadge?: boolean;
  /** Catalog listings: below 360px the card becomes a row (photo left, details right). */
  listOnMobile?: boolean;
}) {
  const image = product.images[0];
  const view = productCardView(product, { showBestSeller: showBestSellerBadge });
  const row = listOnMobile;

  return (
    <article
      className={cn(
        "pcard group relative flex h-full flex-col rounded-xl border border-border bg-card p-2 transition-[box-shadow,border-color] duration-200 hover:border-transparent hover:shadow-elev-2 sm:p-2.5 has-[.pcard-link:focus-visible]:outline-2 has-[.pcard-link:focus-visible]:outline-offset-2 has-[.pcard-link:focus-visible]:outline-ring",
        row &&
          "max-[360px]:grid max-[360px]:grid-cols-[38%_minmax(0,1fr)] max-[360px]:grid-rows-[auto_1fr] max-[360px]:gap-x-3.5",
      )}
      data-heat="product-card"
    >
      {/* First in the DOM, second on screen (flex order): keyboard and screen
          readers meet the product name before the image's controls. */}
      <h3
        className={cn(
          "order-2 px-1 pt-2.5 font-sans text-sm font-semibold leading-snug text-foreground sm:pt-3 sm:text-[15px]",
          row && "max-[360px]:col-start-2 max-[360px]:row-start-1 max-[360px]:px-0 max-[360px]:pt-1 max-[360px]:pr-9 max-[360px]:text-[15px]",
        )}
      >
        <Link
          href={`/products/${product.slug}`}
          className="pcard-link line-clamp-2 outline-none after:absolute after:inset-0 after:z-10 after:content-[''] group-hover:text-primary"
        >
          {product.name}
        </Link>
      </h3>
      <div
        className={cn(
          "pcard-media relative order-1 overflow-hidden rounded-lg bg-(--pcard-media)",
          PRODUCT_FRAME_CLASS,
          row && "max-[360px]:col-start-1 max-[360px]:row-span-2 max-[360px]:row-start-1 max-[360px]:self-start",
        )}
      >
        {image ? (
          <ProductPhoto
            src={image.url}
            alt={image.alt ?? product.name}
            sizes={row ? "(max-width: 359px) 40vw, (max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"}
            priority={priority}
            className={cn(
              "transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]",
              view.outOfStock && "opacity-60 grayscale-[35%]",
            )}
          />
        ) : null}
        {view.badge && (
          <span
            className={cn(
              "pointer-events-none absolute left-2 top-2 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase leading-none tracking-[0.1em]",
              view.badge === "bestSeller" ? "bg-haldi text-haldi-foreground" : "bg-card/95 text-muted-foreground",
            )}
          >
            {BADGE_LABEL[view.badge]}
          </span>
        )}
        {/* Hover/focus-revealed on pointer devices only: on touch the whole card
            already opens the product, so a second floating control is clutter. */}
        <div className="absolute bottom-2 right-2 z-20 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:hidden">
          <QuickViewButton productId={product.id} productName={product.name} wishlisted={wishlisted} />
        </div>
      </div>
      <div className="absolute right-2.5 top-2.5 z-20 sm:right-3 sm:top-3">
        <WishlistButton productId={product.id} initial={wishlisted} appearance="overlay" />
      </div>

      <div
        className={cn(
          "order-3 flex flex-1 flex-col px-1 pb-0.5",
          row && "max-[360px]:col-start-2 max-[360px]:row-start-2 max-[360px]:px-0 max-[360px]:pb-0",
        )}
      >
        {(view.sizeLabel || view.lowStock || product.ratingCount > 0) && (
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground sm:text-[13px]">
            {view.sizeLabel && (
              <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground/80">{view.sizeLabel}</span>
            )}
            {product.ratingCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <Star aria-hidden className="size-3 fill-gold text-gold" />
                <span aria-hidden>
                  {product.ratingAvg.toFixed(1)} ({product.ratingCount})
                </span>
                <span className="sr-only">
                  Rated {product.ratingAvg.toFixed(1)} out of 5 from {product.ratingCount}{" "}
                  {product.ratingCount === 1 ? "review" : "reviews"}
                </span>
              </span>
            )}
            {view.lowStock ? (
              <span className="basis-full font-medium text-haldi-text">Only {view.lowStock} left</span>
            ) : null}
          </p>
        )}
        <div
          className={cn(
            "mt-auto flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-2.5",
            // Row: price sits under the name, "Add" drops to the photo's bottom edge.
            row && "max-[360px]:contents",
          )}
        >
          <ProductPrice
            price={view.price}
            mrp={view.mrp}
            off={view.off}
            fromPrice={view.fromPrice}
            className={row ? "max-[360px]:mt-2" : undefined}
          />
          <div className={cn("relative z-20 shrink-0", row && "max-[360px]:mt-auto max-[360px]:pt-3")}>
            <QuickAddButton product={product} className="max-sm:h-10" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({
  products,
  wishlistedIds,
  className,
  priorityCount = 0,
  showBestSellerBadge,
  listOnMobile = false,
}: {
  products: ProductCardData[];
  wishlistedIds?: Set<string>;
  /** Override the responsive grid classes when a section needs a different density. */
  className?: string;
  /** LCP hint: eagerly load the first N card images (pass only for the section actually rendered first on the page). */
  priorityCount?: number;
  showBestSellerBadge?: boolean;
  /** Catalog listings: one card per row (photo left) below 360px. */
  listOnMobile?: boolean;
}) {
  const showBadge = showBestSellerBadge ?? bestSellerBadgeMeaningful(products);
  return (
    <div className="@container">
      <div className={cn(PRODUCT_GRID_CLASS, listOnMobile && "max-[360px]:grid-cols-1 max-[360px]:gap-y-4", className)}>
        {products.map((p, i) => (
          // Fade each card up as it scrolls into view (staggered per row).
          // Reveal is reduced-motion gated + passes RSC children straight through.
          <Reveal key={p.id} className="h-full" delay={(i % 5) * 40}>
            <ProductCard
              product={p}
              wishlisted={wishlistedIds?.has(p.id)}
              priority={i < priorityCount}
              showBestSellerBadge={showBadge}
              listOnMobile={listOnMobile}
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/**
 * Horizontal scroll-snap rail on mobile, scroller with arrows on tablet/desktop.
 * Home sections get a browsable "carousel" vs. the catalog grid — same card.
 */
export function ProductRail({
  products,
  wishlistedIds,
  priorityCount = 0,
  showBestSellerBadge,
  desktopColumns = 4,
}: {
  products: ProductCardData[];
  wishlistedIds?: Set<string>;
  /** LCP hint: eagerly load the first N card images (pass only for the section actually rendered first on the page). */
  priorityCount?: number;
  showBestSellerBadge?: boolean;
  /** Whole cards visible per view from lg (tablet always shows 3) — never a clipped card at the edge. */
  desktopColumns?: 3 | 4;
}) {
  const showBadge = showBestSellerBadge ?? bestSellerBadgeMeaningful(products);
  return (
    <>
      {/* Mobile: edge-to-edge rail of larger cards (~1.7 visible) so it reads
          differently from the 2-up grids and the next card clearly peeks.
          `md:hidden` lives on a wrapper: the unlayered `.scroll-rail` display:flex
          beats it on the track itself, which used to show both rails on desktop. */}
      <div className="md:hidden">
        <div className="scroll-rail -mx-4 scroll-px-4 gap-3 px-4 pb-1">
          {products.map((p, i) => (
            <div key={p.id} className="w-[56vw] max-w-[240px] shrink-0">
              <Reveal className="h-full" delay={(i % 4) * 50}>
                <ProductCard
                  product={p}
                  wishlisted={wishlistedIds?.has(p.id)}
                  priority={i < priorityCount}
                  showBestSellerBadge={showBadge}
                />
              </Reveal>
            </div>
          ))}
        </div>
      </div>
      {/* Tablet/desktop: a real horizontal rail (hover-revealed arrows), not a
          static grid — browsing past what fits on screen is the point of a
          "rail" vs. the catalog's paginated ProductGrid. */}
      <ProductRailScroller className="hidden md:block">
        {products.map((p, i) => (
          <div
            key={p.id}
            data-rail-item
            className={cn(
              // Track gap is 1rem: n cards + (n-1) gaps fill the width exactly.
              "w-[calc((100%-2rem)/3)] shrink-0",
              desktopColumns === 4 && "lg:w-[calc((100%-3rem)/4)]",
            )}
          >
            <Reveal className="h-full" delay={(i % 5) * 40}>
              <ProductCard
                product={p}
                wishlisted={wishlistedIds?.has(p.id)}
                priority={i < priorityCount}
                showBestSellerBadge={showBadge}
              />
            </Reveal>
          </div>
        ))}
      </ProductRailScroller>
    </>
  );
}
