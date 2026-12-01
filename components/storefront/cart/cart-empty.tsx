import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/storefront/empty-state";
import { cldUrl } from "@/lib/cld";

export type EmptyCartCategory = { slug: string; name: string; image: string | null };

/** One empty-cart moment for both /cart and /checkout. With categories (the
 *  cart page passes the real ones) it doubles as a way back into the range. */
export function CartEmpty({
  description = "Start with one of our picks, or browse a category below.",
  categories = [],
}: {
  description?: string;
  categories?: EmptyCartCategory[];
}) {
  return (
    <EmptyState
      icon={ShoppingBag}
      title="Your cart is empty"
      description={categories.length > 0 ? description : "Find something you'll enjoy in the pantry."}
      action={{ label: "Shop best sellers", href: "/products?sort=best-sellers" }}
      secondaryAction={{ label: "Browse all products", href: "/products" }}
      className="bg-haldi-wash"
    >
      {categories.length > 0 && (
        <nav aria-label="Shop by category" className="mt-9 w-full max-w-4xl">
          <ul className="flex flex-wrap justify-center gap-2.5">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/categories/${c.slug}`}
                  className="flex min-h-12 items-center gap-2.5 rounded-full bg-card py-1 pr-4 pl-1 text-sm font-medium text-foreground transition-shadow outline-none hover:shadow-elev-2 focus-visible:ring-[3px] focus-visible:ring-ring/50 [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.98] motion-safe:transition-[box-shadow,transform]"
                >
                  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small Cloudinary-sized thumb
                      <img src={cldUrl(c.image, { w: 96, h: 96, crop: "fit" })} alt="" loading="lazy" className="size-9 object-contain" />
                    ) : (
                      <span aria-hidden className="font-heading text-lg text-muted-foreground">{c.name.charAt(0)}</span>
                    )}
                  </span>
                  <span>{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </EmptyState>
  );
}
