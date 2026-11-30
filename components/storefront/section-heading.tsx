import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shared editorial section header: optional eyebrow, serif heading, quiet
 *  supporting line, and a plain "View all →" text link aligned to the
 *  baseline — typography carries the hierarchy, not decoration. */
export function SectionHeading({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  eyebrow,
  aside = false,
}: {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  eyebrow?: string;
  /** lg+: a side column (heading, line, then the link stacked) beside the content. */
  aside?: boolean;
}) {
  return (
    <div
      className={cn(
        "mb-5 flex items-end justify-between gap-4 sm:mb-8 sm:gap-6 md:mb-10",
        aside && "lg:mb-0 lg:flex-col lg:items-start lg:justify-start lg:gap-5 lg:pt-1",
      )}
    >
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="font-heading text-heading font-normal text-foreground">{title}</h2>
        {subtitle && (
          <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground sm:mt-2 sm:text-[15px]">{subtitle}</p>
        )}
      </div>
      {ctaHref && ctaLabel && (
        <Link
          href={ctaHref}
          className={cn(
            // The section's way onward is an action, so it carries the brand ink.
            "inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 transition-colors hover:underline",
            aside && "lg:underline lg:decoration-foreground/35 lg:underline-offset-[6px] lg:hover:decoration-current",
          )}
        >
          {ctaLabel} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
