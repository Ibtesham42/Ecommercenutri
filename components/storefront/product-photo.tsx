"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ImageProps } from "next/image";
import { BlurImage } from "@/components/storefront/blur-image";
import { PHOTO_CROP_MAIN, photoFit } from "@/lib/product-card";
import { cn } from "@/lib/utils";

/**
 * A product photo (`next/image` `fill`) that adapts to whatever was uploaded —
 * portrait, square or landscape. Once the image has loaded it compares the
 * photo's real proportions with the frame it is rendered in and fills the
 * frame only when that trims no more than `maxCrop` (see `photoFit`);
 * otherwise the whole image sits on the frame's matte. Starts as `contain`, so
 * nothing is ever cropped before it has been measured. Re-measures when the
 * frame changes shape (e.g. the PDP gallery's viewport-capped height).
 */
export function ProductPhoto({
  maxCrop = PHOTO_CROP_MAIN,
  className,
  onLoad,
  ...props
}: Omit<ImageProps, "fill"> & { maxCrop?: number }) {
  const ref = useRef<HTMLImageElement | null>(null);
  const [fit, setFit] = useState<"cover" | "contain">("contain");

  const measure = useCallback(() => {
    const img = ref.current;
    if (!img || !img.naturalWidth || !img.clientHeight) return;
    setFit(photoFit(img.naturalWidth / img.naturalHeight, img.clientWidth / img.clientHeight, maxCrop));
  }, [maxCrop]);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    if (img.complete) measure();
    const ro = new ResizeObserver(measure);
    ro.observe(img);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <BlurImage
      {...props}
      ref={ref}
      fill
      data-fit={fit}
      onLoad={(e) => {
        measure();
        onLoad?.(e);
      }}
      className={cn(fit === "cover" ? "object-cover" : "object-contain", className)}
    />
  );
}
