import Link from "next/link";
import { SectionHeading } from "@/components/storefront/section-heading";
import { BannerVideo } from "@/components/storefront/banner-video";
import { cldUrl } from "@/lib/cld";
import { normalizeQuality, resolvePoster } from "@/lib/video";
import { cn } from "@/lib/utils";
import type { HeroSlideView } from "@/components/storefront/hero-slider";

/**
 * The Hero Slider's media shown as a compact product spotlight — used when the
 * brand hero (which owns the headline) is also on, so the slider no longer
 * repeats the same headline as a second hero. Every slide is visible at once as
 * a portrait 3:4 tile (the uploaded product videos are portrait, so nothing is
 * cropped); phones get two per row, more than two scroll sideways. A slide with
 * a link opens it; its own title/subtitle (if set) captions the tile.
 */
export function SpotlightBand({ slides }: { slides: HeroSlideView[] }) {
  if (slides.length === 0) return null;
  const rail = slides.length > 2;
  return (
    <section aria-label="In the spotlight" className="shop-container shop-section" data-plain data-heat="hero-slider">
      <div className="lg:grid lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:gap-16">
        <SectionHeading aside title="In the spotlight" ctaLabel="Shop all" ctaHref="/products" />
        <ul
          className={cn(
            "flex gap-3 sm:gap-4",
            rail && "scroll-rail -mx-4 scroll-px-4 px-4 pb-1 sm:mx-0 sm:px-0",
          )}
        >
          {slides.map((slide, i) => (
            <li
              key={slide.id}
              className={cn(
                "min-w-0 shrink-0 basis-[calc(50%-0.375rem)] sm:basis-56 lg:basis-72",
                rail && "max-sm:basis-[44%]",
              )}
            >
              <SpotlightTile slide={slide} first={i === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function SpotlightTile({ slide, first }: { slide: HeroSlideView; first: boolean }) {
  const caption = slide.title || slide.subtitle;
  const body = (
    <>
      <span className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-(--tile)">
        <TileMedia slide={slide} first={first} />
      </span>
      {caption && (
        <span className="mt-2.5 block px-0.5">
          {slide.title && (
            <span className="block truncate font-heading text-[15px] font-semibold leading-snug sm:text-base">
              {slide.title}
            </span>
          )}
          {slide.subtitle && (
            <span className="block truncate text-[13px] text-muted-foreground">{slide.subtitle}</span>
          )}
        </span>
      )}
    </>
  );
  if (!slide.href) return <div>{body}</div>;
  return (
    <Link
      href={slide.href}
      aria-label={slide.title ? `Shop ${slide.title}` : undefined}
      className="group block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.98] motion-safe:transition-transform"
    >
      {body}
    </Link>
  );
}

function TileMedia({ slide, first }: { slide: HeroSlideView; first: boolean }) {
  if (slide.mediaType === "VIDEO" && slide.videoUrl) {
    const quality = normalizeQuality(slide.videoQuality);
    return (
      <BannerVideo
        src={slide.videoUrl}
        poster={resolvePoster(slide.videoUrl, slide.videoPoster, quality) || undefined}
        quality={quality}
        className="absolute inset-0 size-full object-cover"
      />
    );
  }
  // The mobile upload is the portrait crop; a desktop-only (landscape) banner is
  // shown whole rather than cut down to a strip.
  const portrait = slide.mobileImage;
  const src = portrait
    ? cldUrl(portrait, { w: 600, h: 800, crop: "fill", dpr: "auto" })
    : cldUrl(slide.desktopImage, { w: 800, crop: "limit", dpr: "auto" });
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- admin media on any host, Cloudinary-sized above
    <img
      src={src}
      alt={slide.title ?? ""}
      loading={first ? "eager" : "lazy"}
      className={cn("absolute inset-0 size-full", portrait ? "object-cover" : "object-contain")}
    />
  );
}
