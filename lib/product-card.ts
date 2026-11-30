import { discountPercent, effectivePrice } from "@/lib/format";

/** Product grid columns follow the space the grid actually gets (container
 *  queries — wrap in `@container`), so a PLP beside a filter sidebar and a
 *  full-width homepage section both land on comfortable card widths:
 *  2 → 3 (≥576px) → 4 (≥896px). Capped at 4: five-up made cards small and
 *  left ragged last rows for the usual 8-product sections. Shared by grid + skeleton. */
export const PRODUCT_GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-6 sm:gap-y-12 @xl:grid-cols-3 @4xl:grid-cols-4";

/** Catalog pages (no sidebar below `lg`): pin 3 columns across 640–1023px, where
 *  the container queries alone would give 2 (narrow) or 4 (near 1000px); below
 *  360px catalog grids are one-per-row lists (`listOnMobile`). `!` because media
 *  vs container query rules have no reliable relative order. */
export const CATALOG_GRID_CLASS = "sm:max-lg:grid-cols-3!";

/** A "Bestseller" badge only means something when it singles a product out:
 *  when most products in a grid carry the flag, the badge is just noise. */
export function bestSellerBadgeMeaningful(products: readonly { isBestSeller: boolean }[]): boolean {
  if (products.length === 0) return false;
  return products.filter((p) => p.isBestSeller).length * 2 <= products.length;
}

/** Stock at or below this shows a quiet "Only N left" note (real stock, never invented). */
export const LOW_STOCK_THRESHOLD = 5;

type CardVariant = {
  weightLabel: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  isDefault: boolean;
};

export type ProductCardBadge = "soldOut" | "bestSeller";

export type ProductCardView = {
  /** Effective price shown (paise). For multi-size products it's the cheapest size. */
  price: number;
  /** MRP of the SAME variant as `price`, only when it's genuinely higher. */
  mrp: number | null;
  /** Whole-number discount on that same variant, or null. */
  off: number | null;
  /** "From" prefix applies — more than one size on offer. */
  fromPrice: boolean;
  /** "100g", or "100g · 200 gm" for a few sizes, or "4 sizes". */
  sizeLabel: string | null;
  outOfStock: boolean;
  /** Units left when low (1–5), else null. */
  lowStock: number | null;
  /** At most ONE badge per card: sold out beats bestseller. */
  badge: ProductCardBadge | null;
};

/**
 * Pure, client-safe view model for a product card (single source of truth for
 * what a card displays — the card and Quick View both read it). Display only:
 * the cart still re-prices authoritatively server-side at checkout.
 *
 * Multi-size products show the cheapest size's price, struck MRP and discount
 * together, so "From ₹125" is never paired with another size's MRP.
 */
export function productCardView(
  product: { isBestSeller: boolean; variants: CardVariant[] },
  { showBestSeller = true }: { showBestSeller?: boolean } = {},
): ProductCardView {
  const variants = product.variants;
  const multiple = variants.length > 1;
  const defaultVariant = variants.find((v) => v.isDefault) ?? variants[0];
  const shown = multiple
    ? variants.reduce((min, v) =>
        effectivePrice(v.price, v.discountPrice) < effectivePrice(min.price, min.discountPrice) ? v : min,
      )
    : defaultVariant;

  const price = shown ? effectivePrice(shown.price, shown.discountPrice) : 0;
  const off = shown ? discountPercent(shown.price, shown.discountPrice) : null;

  const totalStock = variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  const outOfStock = totalStock <= 0;

  let sizeLabel: string | null = null;
  if (multiple) {
    sizeLabel =
      variants.length <= 3
        ? variants.map((v) => v.weightLabel).join(" · ")
        : `${variants.length} sizes`;
  } else if (defaultVariant?.weightLabel) {
    sizeLabel = defaultVariant.weightLabel;
  }

  return {
    price,
    mrp: off && shown ? shown.price : null,
    off,
    fromPrice: multiple,
    sizeLabel,
    outOfStock,
    lowStock: !outOfStock && totalStock <= LOW_STOCK_THRESHOLD ? totalStock : null,
    badge: outOfStock ? "soldOut" : product.isBestSeller && showBestSeller ? "bestSeller" : null,
  };
}

/** A size label is noise beside a name that already says it ("Peri Peri
 *  Makhana 80g · 80g"): drop it for one-line contexts (hero caption, sticky bar). */
export function sizeLabelUnlessInName(name: string, sizeLabel: string | null | undefined): string | null {
  if (!sizeLabel) return null;
  const squash = (s: string) => s.toLowerCase().replace(/\s+/g, "");
  return squash(name).includes(squash(sizeLabel)) ? null : sizeLabel;
}

/** Product photo frame shared by cards, the PDP gallery and cart lines:
 *  portrait 3:4 — the shape most catalogue packshots are shot in. */
export const PRODUCT_FRAME_CLASS = "aspect-[3/4]";

/**
 * How a photo sits in its frame (pure, client-safe). `cover` only when filling
 * the frame trims at most `maxCrop` of the photo — i.e. background around a
 * centred packshot; anything further from the frame's shape is shown whole
 * (`contain`) so a label, lid or certificate is never cut. Originals are never
 * altered: this is display only, and the lightbox always shows the full image.
 */
export function photoFit(naturalRatio: number, frameRatio: number, maxCrop: number): "cover" | "contain" {
  if (!(naturalRatio > 0) || !(frameRatio > 0)) return "contain";
  const crop = 1 - Math.min(naturalRatio, frameRatio) / Math.max(naturalRatio, frameRatio);
  return crop <= maxCrop ? "cover" : "contain";
}

/** Main photos: trims up to ~a quarter (a 9:16 or square shot in a 3:4 frame). */
export const PHOTO_CROP_MAIN = 0.26;
/** Secondary shots (labels, certificates, nutrition panels): only a sliver. */
export const PHOTO_CROP_DETAIL = 0.04;
