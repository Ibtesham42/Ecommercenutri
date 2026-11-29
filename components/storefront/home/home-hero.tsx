import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlurImage } from "@/components/storefront/blur-image";
import { MithilaFish } from "@/components/storefront/mithila-fish";
import { Marigold } from "@/components/storefront/spin/spin-motifs";
import { formatPrice } from "@/lib/format";
import { sizeLabelUnlessInName } from "@/lib/product-card";
import { cn } from "@/lib/utils";
import type { HeroContent } from "@/lib/validations/admin";

/** A real catalogue product photographed for the hero arch (never stock art). */
export type HeroSpotlight = {
  slug: string;
  name: string;
  image: string;
  imageAlt: string | null;
  sizeLabel: string | null;
  price: number;
  fromPrice: boolean;
};

/** Process promises only — what Nutriyet does, not health or purity claims. */
const PROMISES = ["Authentic ingredients", "Thoughtful processing", "Carefully packed"] as const;

/**
 * Type-led homepage hero ("Hero Banner" section). Serif headline + one solid
 * action on the left; on the right a real product photo in a Mithila arch with
 * a caption linking to it. Without a spotlight product (or in the admin
 * preview) the copy simply spans the band. Admin colours/stats still apply.
 */
export function HomeHero({
  content,
  spotlight,
  showPromises = true,
}: {
  content: HeroContent;
  spotlight?: HeroSpotlight | null;
  /** Off when the trust strip follows the hero — it already says the same. */
  showPromises?: boolean;
}) {
  const captionSize = spotlight ? sizeLabelUnlessInName(spotlight.name, spotlight.sizeLabel) : null;
  const style: CSSProperties = {};
  if (content.bgColor) style.background = content.bgColor;
  if (content.textColor) style.color = content.textColor;
  const styled = Boolean(content.bgColor || content.textColor);
  const muted = content.textColor ? "opacity-80" : "text-foreground/75";

  return (
    <section data-heat="hero" aria-labelledby="home-hero-title" style={styled ? style : undefined}>
      <div
        className={cn(
          "shop-container grid gap-7 pt-6 pb-2 sm:gap-8 sm:pt-10 md:gap-10 md:pt-12 md:pb-4 lg:items-center lg:gap-16 lg:pt-14 lg:pb-6 xl:gap-20",
          spotlight && "md:grid-cols-[1.08fr_0.92fr] md:items-end lg:grid-cols-[1.15fr_0.85fr] lg:items-center",
        )}
      >
        <div className="grid content-center gap-4 sm:gap-5 lg:gap-6 lg:pb-6">
          {content.eyebrow && (
            <p className="eyebrow flex items-center gap-2.5">
              <MithilaFish />
              {content.eyebrow}
            </p>
          )}
          <h1 id="home-hero-title" className="font-heading text-display font-normal">
            {content.title}
            {content.highlight && (
              <>
                {" "}
                <em className="block font-light italic">{content.highlight}</em>
              </>
            )}
          </h1>
          {content.description && (
            <p className={cn("max-w-[34rem] text-base leading-relaxed sm:text-[17px] lg:text-lg", muted)}>
              {content.description}
            </p>
          )}
          {(content.primaryLabel || content.secondaryLabel) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-7">
              {content.primaryLabel && (
                <Button
                  asChild
                  className="h-12 rounded-xs px-7 text-[15px] font-semibold max-[359px]:w-full"
                >
                  <Link href={content.primaryHref || "/products"}>{content.primaryLabel}</Link>
                </Button>
              )}
              {content.secondaryLabel && content.secondaryHref && (
                <Link
                  href={content.secondaryHref}
                  className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium underline decoration-foreground/35 underline-offset-[6px] transition-colors hover:decoration-current"
                >
                  {content.secondaryLabel} <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
          )}
          {content.stats.length > 0 ? (
            <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-current/15 pt-5">
              {content.stats.map((s, i) => (
                <div key={i}>
                  <dt className={cn("text-xs", muted)}>{s.label}</dt>
                  <dd className="font-heading text-2xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : showPromises ? (
            <ul className={cn("flex flex-wrap gap-x-5 gap-y-2 border-t border-current/15 pt-5 text-[13px]", muted)}>
              {PROMISES.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <span aria-hidden className="size-1 rounded-full bg-gold" />
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {spotlight && (
          <figure className="relative m-0">
            {/* One marigold tucked against the arch — the festive accent of the
                campaign palette, kept to a single small mark (md+). */}
            <Marigold className="pointer-events-none absolute -left-7 top-[58%] z-10 hidden size-16 drop-shadow-[0_6px_10px_oklch(0.4_0.08_60/0.25)] md:block lg:-left-9 lg:size-20" />
            <Link
              href={`/products/${spotlight.slug}`}
              tabIndex={-1}
              aria-hidden
              className="relative block aspect-[5/5.6] overflow-hidden rounded-t-full bg-oat min-[480px]:aspect-[5/5.4] md:aspect-[3/4.1] lg:aspect-auto lg:h-[min(40rem,calc(100svh-12rem))] lg:min-h-[32rem]"
            >
              <BlurImage
                src={spotlight.image}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 40vw, (min-width: 768px) 45vw, 100vw"
                className="object-cover object-[50%_62%]"
              />
              {/* Inner gold hairline echoing the arch (decorative). */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-2.5 rounded-t-full border border-[oklch(0.93_0.04_85/0.75)]"
              />
            </Link>
            <figcaption className="flex items-baseline justify-between gap-3 border-b border-border py-3 text-sm">
              <span className="min-w-0">
                <span className="font-heading text-[17px]">{spotlight.name}</span>
                {captionSize && <span className="text-muted-foreground"> · {captionSize}</span>}
              </span>
              <Link
                href={`/products/${spotlight.slug}`}
                className="-my-3 shrink-0 py-3 font-medium underline decoration-foreground/35 underline-offset-[5px] hover:decoration-current"
              >
                {spotlight.fromPrice && "From "}
                {formatPrice(spotlight.price)} — View
                <span className="sr-only"> {spotlight.name}</span>
              </Link>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
