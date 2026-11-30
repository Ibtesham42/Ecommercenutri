import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export type Crumb = { name: string; href?: string };

/** Shared storefront breadcrumb. The last item renders as the current page.
 *  On phones a deep trail (product pages) drops that last crumb — it repeats the
 *  heading right below and would wrap the trail onto a second line. */
export function PageBreadcrumb({ items }: { items: Crumb[] }) {
  const trimOnPhones = items.length > 3;
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <span key={item.name} className="contents">
              <BreadcrumbItem className={cn(isLast && trimOnPhones && "max-sm:hidden")}>
                {isLast || !item.href ? (
                  <BreadcrumbPage className="line-clamp-1">{item.name}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    href={item.href}
                    // Pads the touch target to ~44px tall without spacing the row out.
                    className="relative after:absolute after:-inset-x-1.5 after:-inset-y-3 after:content-['']"
                  >
                    {item.name}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && (
                <BreadcrumbSeparator className={cn(i === items.length - 2 && trimOnPhones && "max-sm:hidden")} />
              )}
            </span>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
