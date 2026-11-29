"use client";

import { useState, type Ref } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

/**
 * `next/image` with a subtle blur-up reveal: the image starts blurred and fades
 * in once decoded, killing the "pop-in". Honors `prefers-reduced-motion` (the
 * blur/scale transition is gated in globals.css `.img-reveal`). No CLS — the
 * caller still controls sizing via `fill`/width+height + `sizes`.
 *
 * `priority` images skip the reveal: `.img-reveal` is opacity 0 until React
 * hydrates and onLoad fires, which held the LCP image invisible for ~1.5s on
 * mobile even after it had downloaded. Above-the-fold should paint at once.
 */
export function BlurImage({
  className,
  onLoad,
  alt,
  ref,
  ...props
}: ImageProps & { ref?: Ref<HTMLImageElement> }) {
  const [loaded, setLoaded] = useState(false);
  if (props.priority) {
    return <Image {...props} ref={ref} alt={alt} onLoad={onLoad} className={className} />;
  }
  return (
    <Image
      {...props}
      ref={ref}
      alt={alt}
      data-loaded={loaded}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      className={cn("img-reveal", className)}
    />
  );
}
