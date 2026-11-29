import { getSpinTeaser } from "@/lib/spin/service";
import { cn } from "@/lib/utils";
import { SpinEntryLink } from "@/components/storefront/spin/spin-entry-link";
import { SpinWheel } from "@/components/storefront/spin/spin-wheel";
import { Marigold, Toran } from "@/components/storefront/spin/spin-motifs";

/** Four tones of the campaign wheel — the illustration is unlabelled, so it
 *  never implies particular prizes. */
const ILLUSTRATION = [1, 2, 3, 4];

/**
 * Spin & Win entry point: a festive cream panel (toran along the top, a small
 * wheel illustration that turns a little while the CTA is hovered) the shopper
 * chooses to open. Never a popup/overlay. Renders nothing unless a campaign is
 * live. Phones: copy beside a small wheel, full-width CTA below. Tablet/desktop:
 * copy + CTA left, the wheel right, its lower edge running off the panel.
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
      <div className="spin-stage group/spin relative isolate overflow-hidden rounded-md border border-(--spin-gold-deep)/30">
        <Toran className="absolute inset-x-0 top-0" />
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] items-start gap-x-4 px-5 pt-11 pb-5 min-[400px]:grid-cols-[minmax(0,1fr)_7.5rem] sm:grid-cols-[minmax(0,1fr)_11rem] sm:items-center sm:gap-x-8 sm:px-8 sm:pt-12 sm:pb-0 md:grid-cols-[minmax(0,1fr)_13rem] lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-16 lg:px-14">
          <div className="min-w-0 sm:pb-9 lg:py-6 lg:pb-12">
            <p className="text-xs font-semibold tracking-[0.2em] text-(--spin-accent) uppercase">Spin &amp; Win</p>
            <h2 className="mt-2 font-heading text-[1.625rem] leading-[1.08] font-normal tracking-[-0.02em] text-balance text-(--spin-fg) sm:text-[2rem] lg:text-[2.625rem]">
              A little fun. A little reward.
            </h2>
            <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-(--spin-fg-muted) sm:text-base">
              Spin for a chance to win up to {teaser.topPercent}% off selected favourites.
            </p>
            <SpinEntryLink source={source} className="mt-6 hidden sm:inline-flex" />
          </div>

          {/* The illustration: the campaign wheel (unlabelled), a marigold at
              its shoulder. From sm its lower part runs off the panel's edge. */}
          <div
            aria-hidden
            className="relative self-start sm:-mb-[22%] sm:self-end lg:-mb-[26%] [&_[data-wheel-disc]]:transition-transform [&_[data-wheel-disc]]:duration-[1400ms] [&_[data-wheel-disc]]:ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-safe:group-hover/spin:[&_[data-wheel-disc]]:rotate-[72deg] motion-safe:group-focus-within/spin:[&_[data-wheel-disc]]:rotate-[72deg]"
          >
            <SpinWheel percents={ILLUSTRATION} rotation={-45} durationMs={0} showLabels={false} className="w-full" />
            <Marigold className="absolute -top-1 -left-3 size-9 sm:-top-2 sm:-left-6 sm:size-14 lg:size-16" />
          </div>

          <SpinEntryLink source={source} className="col-span-2 mt-5 w-full sm:hidden" />
        </div>
      </div>
    </section>
  );
}
