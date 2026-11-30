import { getSpinTeaser } from "@/lib/spin/service";
import { cn } from "@/lib/utils";
import { SpinEntryLink } from "@/components/storefront/spin/spin-entry-link";
import { SpinWheel } from "@/components/storefront/spin/spin-wheel";
import { Marigold, Toran } from "@/components/storefront/spin/spin-motifs";

/** Four tones of the campaign wheel — the illustration is unlabelled, so it
 *  never implies particular prizes. */
const ILLUSTRATION = [1, 2, 3, 4];

/**
 * Spin & Win entry point: a festive cream panel (toran along the top) the
 * shopper chooses to open. Never a popup/overlay; renders nothing unless a
 * campaign is live. The wheel is always shown WHOLE (no bleed off the panel).
 * Phones: copy beside a compact wheel, full-width CTA below. Tablet: copy and
 * a mid-size wheel side by side. Desktop: a contained band (max ~68rem) — copy
 * on the left, the wheel in a sun-ray halo on the right, both vertically
 * centred so neither side leaves dead space. The wheel turns a little while
 * the CTA is hovered (reduced-motion: no turn).
 */
export async function SpinEntryBand({
  source,
  className,
  contained = true,
}: {
  source: string;
  className?: string;
  /** false when the caller already sits inside a shop-container. */
  contained?: boolean;
}) {
  const teaser = await getSpinTeaser();
  if (!teaser) return null;
  return (
    <section aria-label="Spin & Win" className={cn(contained && "shop-container", className)}>
      <div className="spin-stage group/spin relative isolate mx-auto max-w-[68rem] overflow-hidden rounded-xl border border-(--spin-gold-deep)/30">
        <Toran className="absolute inset-x-0 top-0" />
        <div className="grid grid-cols-[minmax(0,1fr)_6.75rem] items-center gap-x-4 px-5 max-[359px]:grid-cols-[minmax(0,1fr)_4.75rem] max-[359px]:gap-x-3 max-[359px]:px-4 pt-11 pb-5 min-[400px]:grid-cols-[minmax(0,1fr)_7.75rem] sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-x-8 sm:px-8 sm:pt-13 sm:pb-9 md:grid-cols-[minmax(0,1fr)_13rem] lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-12 lg:px-14 lg:pt-14 lg:pb-11">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-(--spin-accent) uppercase">
              <Marigold className="size-5 max-sm:hidden" />
              Spin &amp; Win
            </p>
            <h2 className="mt-2 font-heading text-[1.625rem] max-[359px]:text-[1.375rem] leading-[1.06] font-semibold tracking-[-0.02em] text-balance text-(--spin-fg) sm:text-[2rem] lg:text-[2.625rem]">
              A little fun. A little reward.
            </h2>
            <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-(--spin-fg-muted) sm:text-base">
              Spin for a chance to win up to{" "}
              <strong className="font-semibold text-(--spin-fg)">{teaser.topPercent}% off</strong> selected favourites.
            </p>
            <SpinEntryLink source={source} className="mt-6 hidden sm:inline-flex" />
          </div>

          {/* The illustration: the campaign wheel (unlabelled), whole, in its
              sun-ray halo — inset so the rays never touch the panel edge. */}
          <div
            aria-hidden
            className="relative p-[9%] [&_[data-wheel-disc]]:transition-transform [&_[data-wheel-disc]]:duration-[1400ms] [&_[data-wheel-disc]]:ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-safe:group-hover/spin:[&_[data-wheel-disc]]:rotate-[72deg] motion-safe:group-focus-within/spin:[&_[data-wheel-disc]]:rotate-[72deg]"
          >
            <SpinWheel percents={ILLUSTRATION} rotation={-45} durationMs={0} showLabels={false} halo className="w-full" />
          </div>

          <SpinEntryLink source={source} className="col-span-2 mt-5 w-full sm:hidden" />
        </div>
      </div>
    </section>
  );
}
