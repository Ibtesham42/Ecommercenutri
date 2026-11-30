"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared PDP variant selection. The purchase panel drives it; the gallery,
 * description and nutrition islands read it — so picking a variant switches
 * the whole page instantly (no reload, keyed remounts fade the swaps in).
 * Every consumer falls back to product-level data when the variant has none,
 * which keeps existing products rendering exactly as before.
 */
const VariantSelectionContext = createContext<{
  variantId: string | null;
  setVariantId: (id: string) => void;
} | null>(null);

export function VariantSelectionProvider({
  initialId,
  children,
}: {
  initialId: string | null;
  children: React.ReactNode;
}) {
  const [variantId, setVariantId] = useState<string | null>(initialId);
  return (
    <VariantSelectionContext.Provider value={{ variantId, setVariantId }}>
      {children}
    </VariantSelectionContext.Provider>
  );
}

/** Null outside a provider — consumers then behave product-level only. */
export function useVariantSelection() {
  return useContext(VariantSelectionContext);
}

/** Description body: the selected variant's own copy, or the product's. */
export function VariantDescription({
  fallback,
  variants,
}: {
  fallback: string;
  variants: { id: string; description: string | null }[];
}) {
  const selection = useVariantSelection();
  const active = variants.find((v) => v.id === selection?.variantId);
  const text = active?.description?.trim() ? active.description : fallback;
  // Keyed by source so switching variants replays the fade-in (and re-collapses).
  return <CollapsibleText key={active?.description?.trim() ? active.id : "product"} text={text} />;
}

/** Long copy shows its first few lines with "Read more" — the full text stays
 *  in the DOM (crawlable, findable) and opens in place. */
const COLLAPSE_AFTER = 420;
function CollapsibleText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const paragraphs = text.trim().split(/\n\s*\n/);
  const long = text.length > COLLAPSE_AFTER;
  // Collapsed = the opening paragraph (clamped if that alone runs long); the
  // rest stays in the DOM, visually hidden until opened.
  const rest = paragraphs.slice(1).join("\n\n");
  return (
    <div className="motion-safe:animate-fade-in">
      <p className={cn("whitespace-pre-line", long && !open && "line-clamp-5")}>{paragraphs[0]}</p>
      {rest && (
        <p className={cn("mt-4 whitespace-pre-line", long && !open && "sr-only")}>{rest}</p>
      )}
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}

/** Selected variant's nutrition label image (hidden when it has none). */
export function VariantNutritionImage({
  variants,
  name,
}: {
  variants: { id: string; nutritionImageUrl: string | null }[];
  name: string;
}) {
  const selection = useVariantSelection();
  const url = variants.find((v) => v.id === selection?.variantId)?.nutritionImageUrl;
  if (!url) return null;
  return (
    <div
      key={url}
      className="overflow-hidden rounded-xl bg-oat motion-safe:animate-fade-in"
    >
      {/* Plain <img>: admin may paste any-host URLs (same policy as stories). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={`${name} — nutrition information`}
        className="w-full object-contain"
        loading="lazy"
      />
    </div>
  );
}
