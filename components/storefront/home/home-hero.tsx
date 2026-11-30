import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Leaf, Package, ShieldCheck } from "lucide-react";
import { BlurImage } from "@/components/storefront/blur-image";
import { MithilaFish } from "@/components/storefront/mithila-fish";
import { formatPrice } from "@/lib/format";
import { sizeLabelUnlessInName } from "@/lib/product-card";
import { cn } from "@/lib/utils";
import type { HeroContent } from "@/lib/validations/admin";

/** A real catalogue product photographed for the hero (never stock art). */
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
const PROMISES = [
  { icon: Leaf, label: "Authentic ingredients" },
  { icon: Package, label: "Carefully packed" },
  { icon: ShieldCheck, label: "Secure payments" },
] as const;

/**
 * Homepage hero ("Hero Banner" section) on deep indigo — the brand's cool
 * counterpoint, so the warm product photography glows. Left: eyebrow, serif
 * headline (the highlight line in turmeric italic), copy and a turmeric
 * "Shop" action. Right: the spotlight product in the Mithila arch, plus (md+)
 * up to two more real best sellers as small price cards, so the first screen
 * is already a shop. Admin bg/text colours still override the band.
 */
export function HomeHero({
  content,
  spotlight,
  picks = [],
  showPromises = true,
}: {
  content: HeroContent;
  spotlight?: HeroSpotlight | null;
  /** More real products for the price cards beside the arch (md+). */
  picks?: HeroSpotlight[];
  /** Off when the trust strip follows the hero — it already says the same. */
  showPromises?: boolean;
}) {
  const style: CSSProperties = {};
  if (content.bgColor) style.background = content.bgColor;
  if (content.textColor) style.color = content.textColor;
  const styled = Boolean(content.bgColor || content.textColor);
  const captionSize = spotlight ? sizeLabelUnlessInName(spotlight.name, spotlight.sizeLabel) : null;

  return (
    <section
      data-heat="hero"
      aria-labelledby="home-hero-title"
      style={styled ? style : undefined}
      className={cn("relative isolate overflow-hidden", !styled && "bg-surface-deep text-surface-deep-foreground")}
    >
      {/* Mithila border along the foot of the band: a double hairline in gold. */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[5px] border-y border-gold/50" />

      <div
        className={cn(
          "shop-container grid grid-cols-[minmax(0,1fr)] gap-8 pt-8 pb-10 sm:pt-12 sm:pb-12 md:gap-10 lg:items-center lg:gap-14 lg:py-14 xl:gap-20 xl:py-16",
          spotlight && "md:grid-cols-[1.05fr_0.95fr] md:items-center lg:grid-cols-[1.1fr_0.9fr]",
        )}
      >
        <div className="grid content-center gap-5 lg:gap-6">
          {content.eyebrow && (
            <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-haldi uppercase">
              <MithilaFish className="text-gold" />
              {content.eyebrow}
            </p>
          )}
          <h1
            id="home-hero-title"
            className="font-heading text-[2.5rem] leading-[1.02] font-semibold tracking-[-0.025em] text-balance sm:text-[3.25rem] lg:text-[4rem] xl:text-[4.5rem]"
          >
            {content.title}
            {content.highlight && (
              <>
                {" "}
                <em className={cn("block font-normal italic", !styled && "text-haldi")}>{content.highlight}</em>
              </>
            )}
          </h1>
          {content.description && (
            <p className="max-w-[34rem] text-base leading-relaxed opacity-80 sm:text-[17px] lg:text-lg">
              {content.description}
            </p>
          )}
          {(content.primaryLabel || content.secondaryLabel) && (
            <div className="mt-1 flex flex-wrap items-center gap-3 sm:gap-4">
              {content.primaryLabel && (
                <Link
                  href={content.primaryHref || "/products"}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-haldi px-7 text-[15px] font-semibold text-haldi-foreground shadow-[0_3px_0_var(--haldi-deep)] transition-[transform,box-shadow,filter] duration-150 outline-none hover:brightness-105 focus-visible:ring-[3px] focus-visible:ring-haldi/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-deep active:translate-y-[2px] active:shadow-[0_1px_0_var(--haldi-deep)] motion-reduce:transition-none max-[359px]:w-full"
                >
                  {content.primaryLabel} <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
              {content.secondaryLabel && content.secondaryHref && (
                <Link
                  href={content.secondaryHref}
                  className="inline-flex h-12 items-center rounded-md border border-current/30 px-6 text-[15px] font-medium transition-colors outline-none hover:bg-white/10 focus-visible:ring-[3px] focus-visible:ring-haldi/60"
                >
                  {content.secondaryLabel}
                </Link>
              )}
            </div>
          )}
          {content.stats.length > 0 ? (
            <dl className="mt-2 flex flex-wrap gap-x-10 gap-y-4 border-t border-current/15 pt-5">
              {content.stats.map((s, i) => (
                <div key={i}>
                  <dt className="text-xs opacity-75">{s.label}</dt>
                  <dd className="font-heading text-2xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : showPromises ? (
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-current/15 pt-5 text-[13px] opacity-85">
              {PROMISES.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="size-4 text-haldi" strokeWidth={1.75} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {spotlight && (
          <div className="relative md:pl-6 lg:pl-10">
            <figure className="relative m-0 mx-auto max-w-[26rem] md:max-w-none">
              <Link
                href={`/products/${spotlight.slug}`}
                tabIndex={-1}
                aria-hidden
                className="relative block aspect-[5/4.3] overflow-hidden rounded-t-full bg-white/5 shadow-[0_30px_60px_-30px_oklch(0.05_0.05_268/0.9)] min-[480px]:aspect-[5/5.4] md:aspect-[4/5] lg:aspect-auto lg:h-[min(38rem,calc(100svh-13rem))] lg:min-h-[30rem]"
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
                <span aria-hidden className="pointer-events-none absolute inset-2.5 rounded-t-full border border-gold/70" />
              </Link>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-heading text-[17px]">{spotlight.name}</span>
                  {captionSize && <span className="opacity-70"> · {captionSize}</span>}
                </span>
                <Link
                  href={`/products/${spotlight.slug}`}
                  className="-my-3 shrink-0 py-3 font-semibold text-haldi underline decoration-haldi/40 underline-offset-[5px] hover:decoration-haldi"
                >
                  {spotlight.fromPrice && "From "}
                  {formatPrice(spotlight.price)} — Shop
                  <span className="sr-only"> {spotlight.name}</span>
                </Link>
              </figcaption>
            </figure>

            {/* Real best sellers as small price cards against the arch (md+):
                the first screen is already somewhere to shop. */}
            {picks.length > 0 && (
              <ul className="absolute top-[12%] -left-2 hidden w-[13.5rem] space-y-3 md:block lg:-left-6 xl:-left-10">
                {picks.slice(0, 2).map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/products/${p.slug}`}
                      className="flex items-center gap-3 rounded-lg bg-card p-2 pr-3 text-card-foreground shadow-elev-3 transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-haldi/60 motion-reduce:transition-none"
                    >
                      <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-muted">
                        <BlurImage src={p.image} alt="" fill sizes="44px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-[13px] leading-snug font-semibold">{p.name}</span>
                        <span className="mt-0.5 block text-[13px] font-bold tabular-nums text-primary">
                          {p.fromPrice && "From "}
                          {formatPrice(p.price)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
