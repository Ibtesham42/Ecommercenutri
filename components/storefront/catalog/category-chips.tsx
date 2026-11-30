import Link from "next/link";
import { getCategoryTree } from "@/lib/queries/catalog";
import { cldUrl } from "@/lib/cld";
import { cn } from "@/lib/utils";

/**
 * Category switcher for catalog pages below `lg` (desktop has the mega-menu and
 * filter sidebar): one swipeable row of pills — "All" then every category with
 * products, each with its real photo — so a shopper hops between ranges without
 * the menu drawer. The current range is a filled indigo pill. Reads the cached
 * nav tree (no extra query per page view).
 */
export async function CategoryChips({ activeSlug }: { activeSlug: string | null }) {
  const tree = await getCategoryTree();
  const categories = tree.filter(
    (c) => c._count.products + c.children.reduce((n, child) => n + child._count.products, 0) > 0,
  );
  if (categories.length < 2) return null;

  return (
    <nav aria-label="Categories" className="lg:hidden">
      <ul className="scroll-rail -mx-4 scroll-px-4 gap-2 px-4 py-0.5 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        <li className="shrink-0">
          <Chip href="/products" active={activeSlug === null} label="All" />
        </li>
        {categories.map((c) => (
          <li key={c.id} className="shrink-0">
            <Chip
              href={`/categories/${c.slug}`}
              // A subcategory page lights its parent's pill.
              active={activeSlug === c.slug || c.children.some((child) => child.slug === activeSlug)}
              label={c.name}
              image={c.image}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Chip({
  href,
  active,
  label,
  image,
}: {
  href: string;
  active: boolean;
  label: string;
  image?: string | null;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center gap-2 rounded-full border pr-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.97] motion-safe:transition-[color,background-color,transform]",
        image ? "pl-1" : "pl-4",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:border-primary/40",
      )}
    >
      {image && (
        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny Cloudinary-sized thumb */}
          <img src={cldUrl(image, { w: 72, h: 72, crop: "fit" })} alt="" loading="lazy" className="size-8 object-contain" />
        </span>
      )}
      {label}
    </Link>
  );
}
