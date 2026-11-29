"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackClient } from "@/components/storefront/behavior-tracker";
import { cn } from "@/lib/utils";

/** The entry CTA: the same saffron "pressable" control as the /spin button
 *  (needs a `.spin-stage` ancestor for its colours). Tracks SPIN_ENTRY. */
export function SpinEntryLink({ source, className }: { source: string; className?: string }) {
  return (
    <Link
      href="/spin"
      onClick={() => trackClient({ type: "SPIN_ENTRY", source })}
      className={cn(
        "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-(--spin-cta) px-6 text-[15px] font-semibold text-(--spin-cta-fg) shadow-[0_3px_0_var(--spin-cta-edge)] transition-[transform,box-shadow,background-color] duration-150 outline-none hover:bg-(--spin-cta-hover) focus-visible:ring-[3px] focus-visible:ring-(--spin-forest) focus-visible:ring-offset-2 focus-visible:ring-offset-(--spin-ground) active:translate-y-[2px] active:shadow-[0_1px_0_var(--spin-cta-edge)] motion-reduce:transition-none",
        className,
      )}
    >
      Spin &amp; Win <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}
