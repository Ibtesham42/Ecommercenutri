import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Consistent empty state used across the storefront (empty cart, wishlist, no
 * search results, no orders). A warm rice-paper panel — not another white
 * card — with a bare icon, the gold hairline used under page headings, and up
 * to two clear next steps.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  className?: string;
  /** Extra content under the actions (shortcuts, suggestions). */
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-oat px-6 py-12 text-center sm:py-16",
        className,
      )}
    >
      <Icon className="size-9 text-primary/70" strokeWidth={1.5} />
      <span className="mt-4 block h-0.5 w-9 rounded-full bg-gold" />
      <h2 className="mt-4 font-heading text-xl font-medium tracking-tight">{title}</h2>
      {description && (
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted-foreground">{description}</p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-6 flex w-full flex-col items-center justify-center gap-2.5 sm:w-auto sm:flex-row">
          {action && (
            <Button asChild className="h-12 rounded-md px-6 text-[15px] font-semibold max-sm:w-full max-sm:max-w-xs">
              <Link href={action.href}>{action.label}</Link>
            </Button>
          )}
          {secondaryAction && (
            <Button
              asChild
              variant="outline"
              className="h-12 rounded-md border-foreground/25 bg-transparent px-6 text-[15px] font-medium max-sm:w-full max-sm:max-w-xs"
            >
              <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
            </Button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
