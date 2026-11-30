import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BlurImage } from "@/components/storefront/blur-image";
import { cn } from "@/lib/utils";

export type ShowcaseCategory = {
  slug: string;
  name: string;
  image: string | null;
  count: number;
};

/** Category lines from the brand's website-structure doc (descriptive, no
 *  claims); categories it doesn't cover get a plain description of the range. */
const LINES: [RegExp, string][] = [
  [/makhana/, "From Bihar's fields to your bowl."],
  [/spice|season|masala/, "Indian food begins with the right spice."],
  [/moringa/, "Green goodness. Simply prepared."],
  [/sattu/, "A Bihar classic for every generation."],
  [/green|wellness/, "Moringa, amla, tulsi and more."],
  [/flour|atta/, "Whole wheat atta and multigrain flours."],
  [/pickle|achaar/, "Bold, traditional achaar."],
];
/** Each category gets its own ground from the palette (food-led, not random). */
const WASH: [RegExp, string][] = [
  [/makhana|flour|atta|sattu/, "bg-haldi-wash"],
  [/moringa/, "bg-leaf-wash"],
  [/spice|season|masala|pickle/, "bg-sindoor-wash"],
];
const lineFor = (slug: string) => LINES.find(([re]) => re.test(slug))?.[1] ?? null;
const washFor = (slug: string, i: number) =>
  WASH.find(([re]) => re.test(slug))?.[1] ?? (i % 2 ? "bg-brand-wash" : "bg-leaf-wash");

/**
 * Category discovery as a bento of large photo tiles — never small circles in
 * empty space. Desktop (5 categories): the lead category is a 2×2 feature,
 * four tiles beside it. Tablet: a 3-column composition (lead spans two).
 * Phones: two columns with the lead full width as a short side-by-side row
 * (copy left, photo right) so the whole range fits in about one screen.
 * Pressing a tile gives a slight sink (reduced-motion: none). Category photos are on white
 * grounds, so `mix-blend-darken` lets the tile colour show through instead
 * of a white box (display only; the photo itself is untouched). Dark mode
 * blends normally — on a dark ground darken would hide the photo. Darken (not multiply) keeps the food colours exactly as shot.
 */
export function CategoryShowcase({ categories }: { categories: ShowcaseCategory[] }) {
  const items = categories.slice(0, 5);
  const bento = items.length === 5;
  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5",
        bento ? "lg:grid-cols-4 lg:grid-rows-2" : items.length >= 4 && "lg:grid-cols-4",
      )}
    >
      {items.map((c, i) => {
        const lead = i === 0 && items.length >= 3;
        const line = lineFor(c.slug);
        return (
          <li
            key={c.slug}
            className={cn(
              lead && "col-span-2",
              lead && bento && "lg:row-span-2",
            )}
          >
            <Link
              href={`/categories/${c.slug}`}
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-xl outline-none transition-[box-shadow,transform] duration-150 hover:shadow-elev-2 focus-visible:ring-[3px] focus-visible:ring-ring/50 [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.98]",
                washFor(c.slug, i),
                lead
                  ? "max-sm:flex-row-reverse max-sm:items-center sm:min-h-[17rem] lg:min-h-0"
                  : "min-h-[10.75rem] sm:min-h-[15rem]",
              )}
            >
              <span
                className={cn(
                  "relative block flex-1",
                  lead
                    ? "max-sm:min-h-[8.75rem] max-sm:w-[44%] max-sm:flex-none max-sm:self-stretch sm:min-h-[11rem] lg:min-h-[19rem]"
                    : "min-h-[6.25rem] sm:min-h-[9rem]",
                )}
              >
                {c.image ? (
                  <BlurImage
                    src={c.image}
                    alt=""
                    fill
                    sizes={lead ? "(min-width: 1024px) 45vw, (min-width: 768px) 60vw, 100vw" : "(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 50vw"}
                    className={cn(
                      "object-contain mix-blend-darken transition-transform dark:mix-blend-normal duration-500 ease-out motion-safe:group-hover:scale-[1.04]",
                      lead ? "p-2.5 sm:p-6 lg:p-10" : "p-2.5 sm:p-4",
                    )}
                  />
                ) : (
                  <span aria-hidden className="absolute inset-0 grid place-items-center font-heading text-6xl text-foreground/20">
                    {c.name.charAt(0)}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "relative block",
                  lead ? "min-w-0 flex-1 p-4 pr-1 sm:p-6 sm:pt-0 lg:p-8 lg:pt-0" : "p-3 pt-0 sm:p-4 sm:pt-0",
                )}
              >
                <span
                  className={cn(
                    "block font-heading leading-tight font-semibold text-foreground",
                    lead ? "text-[1.25rem] sm:text-[1.625rem] lg:text-[2rem]" : "text-[15px] sm:text-[17px] lg:text-lg",
                  )}
                >
                  {c.name}
                </span>
                {line && (
                  <span
                    className={cn(
                      "mt-1 block text-foreground/70",
                      lead ? "text-sm sm:text-[15px]" : "hidden text-[13px] sm:block",
                    )}
                  >
                    {line}
                  </span>
                )}
                <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-primary">
                  {lead ? "Shop " : ""}
                  {c.count} {c.count === 1 ? "product" : "products"}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
