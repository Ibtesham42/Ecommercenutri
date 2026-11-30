import { prisma } from "@/lib/prisma";
import { getCategories } from "@/lib/queries/catalog";
import { getBestSellers, getProducts, type ProductCardData } from "@/lib/queries/products";
import { getBlogPosts } from "@/lib/queries/blog";

export type StoryPhoto = { src: string; alt: string };
export type StoryPost = { slug: string; title: string; coverImage: string };

/**
 * Everything the About page tells its story with — all real catalogue and
 * journal content, never stock art:
 *  - the makhana range (best sellers first, in stock) for the product sections;
 *  - the lead makhana product's own gallery (the brand's Mithila-set photos);
 *  - the journal's makhana posts (the pond harvest guide + a recipe) for the
 *    "pond to kitchen" story, credited and linked.
 * Every piece is optional; the page drops a visual rather than fake one.
 */
export async function getAboutStory() {
  const [categories, posts] = await Promise.all([getCategories(), getBlogPosts()]);
  const shopCategories = categories.filter((c) => c._count.products > 0);
  const makhanaCategory = shopCategories.find((c) => /makhana/i.test(c.slug)) ?? null;

  // Named makhana only — the category can hold other items filed under it,
  // and these sections promise makhana.
  const makhana: ProductCardData[] = makhanaCategory
    ? (await getProducts({ category: makhanaCategory.slug, sort: "best-sellers", inStock: true, perPage: 12 })).products
        .filter((p) => /makhana|fox ?nut/i.test(p.name))
        .slice(0, 8)
    : [];

  const lead = makhana.find((p) => p.images.length > 0) ?? null;
  const gallery: StoryPhoto[] = lead
    ? (
        await prisma.productImage
          .findMany({
            where: { productId: lead.id },
            orderBy: { sortOrder: "asc" },
            select: { url: true, alt: true },
            // Only the first two: further gallery slots are often label or
            // certificate shots, not photographs.
            take: 2,
          })
          .catch(() => [])
      ).map((i) => ({ src: i.url, alt: i.alt ?? lead.name }))
    : [];

  const withCover = posts.filter(
    (p): p is typeof p & { coverImage: string } => Boolean(p.coverImage) && /makhana/i.test(`${p.tag ?? ""} ${p.slug}`),
  );
  const toPost = (p: (typeof withCover)[number] | undefined): StoryPost | null =>
    p ? { slug: p.slug, title: p.title, coverImage: p.coverImage } : null;
  // The guide (tag exactly "Makhana") shows the harvest; a recipe post shows it cooked.
  const guide = toPost(withCover.find((p) => p.tag?.trim().toLowerCase() === "makhana"));
  const recipe = toPost(withCover.find((p) => /recipe/i.test(`${p.tag ?? ""} ${p.slug}`)));

  return {
    categories: shopCategories,
    makhanaCategory: makhanaCategory ? { slug: makhanaCategory.slug, name: makhanaCategory.name } : null,
    makhana,
    lead,
    gallery,
    guide,
    recipe,
  };
}

/** One genuine brand photograph for chrome surfaces (the sign-in panel): the
 *  first photo of the best-selling makhana product, else any best seller. */
export async function getBrandPhoto(): Promise<StoryPhoto | null> {
  try {
    const best = await getBestSellers(12);
    const pick = best.find((p) => p.images[0] && /makhana/i.test(p.category.slug)) ?? best.find((p) => p.images[0]);
    return pick ? { src: pick.images[0].url, alt: pick.images[0].alt ?? pick.name } : null;
  } catch {
    return null;
  }
}

/**
 * Real in-stock products for a pantry keyword (from `pantryKeyword`): the
 * category whose slug/name contains it, narrowed to products named with it when
 * any are (a category can hold other items filed under it). Best sellers first.
 */
export async function getProductsForKeyword(keyword: string, take = 8): Promise<ProductCardData[]> {
  try {
    const categories = (await getCategories()).filter((c) => c._count.products > 0);
    const cat = categories.find((c) => `${c.slug} ${c.name}`.toLowerCase().includes(keyword));
    if (!cat) return [];
    const { products } = await getProducts({ category: cat.slug, sort: "best-sellers", inStock: true, perPage: 16 });
    const named = products.filter((p) => p.name.toLowerCase().includes(keyword));
    return (named.length > 0 ? named : products).slice(0, take);
  } catch {
    return [];
  }
}
