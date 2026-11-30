import { Fragment, type ReactNode } from "react";
import { ProductGrid, ProductRail } from "@/components/storefront/product-card";
import { SectionHeading } from "@/components/storefront/section-heading";
import { Reveal } from "@/components/storefront/reveal";
import { StoriesRail } from "@/components/storefront/stories-rail";
import { EditorialHero } from "@/components/storefront/home/editorial-hero";
import { StoryBand } from "@/components/storefront/home/story-band";
import { JournalSection } from "@/components/storefront/home/journal-section";
import { HeroRevealOverlay } from "@/components/storefront/hero-reveal/hero-reveal-overlay";
import { Showcase3D } from "@/components/storefront/showcase-3d";
import { BannerStrip } from "@/components/storefront/banner-strip";
import { RecommendedProducts } from "@/components/storefront/recommended-products";
import { RecoClickArea } from "@/components/storefront/reco-click-area";
import { HomeHero, type HeroSpotlight } from "@/components/storefront/home/home-hero";
import { SpotlightBand } from "@/components/storefront/home/spotlight-band";
import type { HeroSlideView } from "@/components/storefront/hero-slider";
import { CategoryShowcase } from "@/components/storefront/home/category-showcase";
import { HomeAiBanner } from "@/components/storefront/home/home-ai-banner";
import { HomeWhyChooseUs } from "@/components/storefront/home/home-why-choose-us";
import { HomeTestimonials } from "@/components/storefront/home/home-testimonials";
import { TrustSection } from "@/components/storefront/growth/trust-section";
import { SpinEntryBand } from "@/components/storefront/spin/spin-entry";
import { getGrowthSettings } from "@/lib/growth-settings";
import { heroRevealLive } from "@/lib/hero-reveal";
import {
  getFeaturedProducts,
  getBestSellers,
  getDealProducts,
  type ProductCardData,
} from "@/lib/queries/products";
import { trending, productCombos } from "@/lib/recommendations/service";
import { getCategories, getPublishedStories } from "@/lib/queries/catalog";
import {
  getActiveHeroSlides,
  heroSlideHref,
  getHomeSectionOrder,
  getHomeSectionsContent,
  getActiveShowcase,
  getHeroRevealSettings,
} from "@/lib/queries/home";
import { getWishlistProductIds } from "@/lib/queries/wishlist";
import type { HomeSectionKey } from "@/lib/home-sections";
import { productCardView } from "@/lib/product-card";

// Personalized + catalog-driven, so render at request time. This also keeps the
// database out of the build step (it's only needed at runtime).
export const dynamic = "force-dynamic";

/** A product rail with fewer items than this reads as broken (a lone card in
 *  an empty row), so data-driven rails below it are skipped. */
const MIN_RAIL_ITEMS = 3;

/** Extra candidates fetched for sections that drop products already shown
 *  higher on the page, so they still fill their limit after de-duplication. */
const DEDUPE_HEADROOM = 8;

/** Best sellers show whole rows only (the grid's column count follows its
 *  container: 2 below @xl, 3 to @4xl, then 4). */
const BEST_SELLER_ROWS =
  "@max-xl:[&>*:nth-child(n+5)]:hidden @xl:@max-4xl:[&>*:nth-child(n+7)]:hidden";

export default async function HomePage() {
  // Content first so catalog sections can honor admin-set item limits.
  const content = await getHomeSectionsContent();

  const [
    featured,
    bestSellers,
    deals,
    categories,
    stories,
    heroSlides,
    sectionOrder,
    wishlistIds,
    trendingProducts,
    combos,
    showcase,
    growth,
    heroReveal,
  ] = await Promise.all([
    getFeaturedProducts((content.featured.limit ?? 8) + DEDUPE_HEADROOM),
    getBestSellers(content.bestSellers.limit ?? 8),
    getDealProducts((content.deals.limit ?? 8) + DEDUPE_HEADROOM),
    getCategories(),
    getPublishedStories(),
    getActiveHeroSlides(),
    getHomeSectionOrder(),
    getWishlistProductIds(),
    trending({ windowDays: 7, limit: content.trending.limit ?? 8 }),
    productCombos(content.combos.items, content.combos.limit ?? 4),
    getActiveShowcase(),
    getGrowthSettings(),
    getHeroRevealSettings(),
  ]);

  // LCP hint: eagerly load the first couple of card images in whichever
  // product section actually renders first in the admin-configured order
  // (varies — hence computed from `sectionOrder`, not hardcoded).
  const firstProductSectionKey = sectionOrder.find(
    (s) => s.enabled && (s.key === "featured" || s.key === "bestSellers"),
  )?.key;

  // One product, one appearance: walking the admin's section order, each
  // product section drops what an earlier one already shows (best sellers,
  // offers and favourites otherwise repeat the same jars). The data-driven
  // offers rail just loses repeats (and hides below MIN_RAIL_ITEMS); the
  // admin-curated favourites keep their full list rather than thin to a stub.
  const productLists = {
    bestSellers,
    featured: featured.slice(0, content.featured.limit ?? 8),
    deals: deals.slice(0, content.deals.limit ?? 8),
  };
  const candidates = { bestSellers, featured, deals };
  const shownIds = new Set<string>();
  for (const s of sectionOrder) {
    if (!s.enabled || !(s.key in productLists)) continue;
    const key = s.key as keyof typeof productLists;
    const limit = productLists[key].length;
    const unseen = candidates[key].filter((p) => !shownIds.has(p.id)).slice(0, limit);
    const list: ProductCardData[] =
      key === "featured" && unseen.length < MIN_RAIL_ITEMS ? productLists[key] : unseen;
    productLists[key] = list;
    for (const p of list) shownIds.add(p.id);
  }
  // Trending and "Picked for you" exclude everything shown above as well.
  const trendingFresh = trendingProducts.filter((p) => !shownIds.has(p.id));

  // Hero arch photo: the first in-stock best seller (then featured) product
  // with a photo — always a real catalogue item, so the caption's price is live.
  const heroCandidates = [...bestSellers, ...featured].filter(
    (p, i, all) => p.images[0] && !productCardView(p).outOfStock && all.findIndex((q) => q.id === p.id) === i,
  );
  const toSpotlight = (p: (typeof heroCandidates)[number]): HeroSpotlight => {
    const v = productCardView(p);
    return {
      slug: p.slug,
      name: p.name,
      image: p.images[0].url,
      imageAlt: p.images[0].alt ?? null,
      sizeLabel: v.sizeLabel,
      price: v.price,
      fromPrice: v.fromPrice,
    };
  };
  const spotlight: HeroSpotlight | null = heroCandidates[0] ? toSpotlight(heroCandidates[0]) : null;
  // Two more real best sellers for the hero's price cards, each from a
  // different category than the spotlight and each other, so the first screen
  // shows range (falls back to any remaining candidates).
  const pickedCats = new Set(heroCandidates[0] ? [heroCandidates[0].category.slug] : []);
  const diverse = heroCandidates.slice(1).filter((p) => {
    if (pickedCats.has(p.category.slug)) return false;
    pickedCats.add(p.category.slug);
    return true;
  });
  const heroPicks = [...diverse, ...heroCandidates.slice(1).filter((p) => !diverse.includes(p))]
    .slice(0, 2)
    .map(toSpotlight);

  // Categories with nothing to buy yet would open an empty page — leave them out.
  const shopCategories = categories.filter((c) => c._count.products > 0);

  // Optional "Product Reveal" packet animation overlaid on the hero slider.
  // Fully additive: when disabled (or with no packet image / no slides), the
  // slider renders bare — no wrapper, no overlay, markup identical to before.
  const revealLive = heroSlides.length > 0 && heroRevealLive(heroReveal);
  // Keep the overlay off the side the slide copy is aligned to.
  const revealSide = heroSlides.some((s) => s.textAlign === "right") ? "left" : "right";
  // The legacy static hero block owns the page <h1> when an admin enables it.
  const heroBlockOn = sectionOrder.some((s) => s.key === "hero" && s.enabled);
  const slideViews: HeroSlideView[] = heroSlides.map((s) => ({
    id: s.id,
    mediaType: s.mediaType,
    videoUrl: s.videoUrl,
    videoPoster: s.videoPoster,
    videoQuality: s.videoQuality,
    title: s.title,
    subtitle: s.subtitle,
    description: s.description,
    desktopImage: s.desktopImage,
    mobileImage: s.mobileImage,
    ctaText: s.ctaText,
    overlay: s.overlay,
    buttonColor: s.buttonColor,
    textAlign: s.textAlign,
    href: heroSlideHref(s),
  }));
  // With the brand hero on, the Hero Slider would be a second hero repeating
  // the same headline — its media becomes a compact spotlight band lower down.
  const sliderAsSpotlight =
    heroBlockOn && heroSlides.length > 0 && sectionOrder.some((s) => s.key === "heroSlider" && s.enabled);

  // Each homepage section keyed for the admin Section Builder. Content comes from
  // the editable defaults (lib/home-content.ts) merged with admin edits, so the
  // page is unchanged until customized. A `null` value (data condition unmet) is
  // skipped even when the section is enabled.
  const sections: Record<HomeSectionKey, ReactNode> = {
    stories: (
      <StoriesRail
        stories={stories.map((s) => ({
          id: s.id,
          title: s.title,
          coverImage: s.coverImage,
          mediaUrl: s.mediaUrl,
          mediaType: s.mediaType,
          ctaText: s.ctaText,
          product: s.product,
        }))}
      />
    ),

    heroSlider: (() => {
      if (heroSlides.length === 0 || sliderAsSpotlight) return null;
      return (
        <EditorialHero
          content={content.hero}
          headingAs="h1"
          showPromises={!growth.trustEnabled}
          overlay={revealLive ? <HeroRevealOverlay settings={heroReveal} side={revealSide} /> : undefined}
          slides={slideViews}
        />
      );
    })(),

    hero: <HomeHero content={content.hero} spotlight={spotlight} picks={heroPicks} showPromises={!growth.trustEnabled} />,

    categories: (
      <section className="shop-container shop-section" data-plain data-heat="categories">
        <SectionHeading
          title={content.categories.title}
          subtitle={content.categories.subtitle}
          ctaLabel={content.categories.ctaLabel}
          ctaHref={content.categories.ctaHref}
        />
        <Reveal>
          <CategoryShowcase
            categories={shopCategories.slice(0, content.categories.limit ?? 8).map((c) => ({
              slug: c.slug,
              name: c.name,
              image: c.image,
              count: c._count.products,
            }))}
          />
        </Reveal>
      </section>
    ),

    featured:
      productLists.featured.length > 0 ? (
        // Deeper-cream band: its own composition, so it never reads as a
        // second Best sellers grid — a browsable rail with the heading as a side
        // column on desktop.
        <section className="bg-oat">
         <div className="shop-container shop-section">
          <div className="lg:grid lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:gap-16">
            <SectionHeading
              aside
              title={content.featured.title}
              subtitle={content.featured.subtitle}
              ctaLabel={content.featured.ctaLabel}
              ctaHref={content.featured.ctaHref}
            />
            <Reveal className="min-w-0">
              <ProductRail
                products={productLists.featured}
                wishlistedIds={wishlistIds}
                priorityCount={firstProductSectionKey === "featured" ? 2 : 0}
                desktopColumns={3}
              />
            </Reveal>
          </div>
         </div>
        </section>
      ) : null,

    bestSellers:
      bestSellers.length > 0 ? (
        <section className="shop-container shop-section" data-plain>
            <SectionHeading
              title={content.bestSellers.title}
              subtitle={content.bestSellers.subtitle}
              ctaLabel={content.bestSellers.ctaLabel}
              ctaHref={content.bestSellers.ctaHref}
            />
            <Reveal>
              {/* An aligned grid with only complete rows: 2×2 on phones, 3×2
                  on tablets, 4×2 on desktop — "View all" carries the rest. */}
              <ProductGrid
                products={bestSellers}
                wishlistedIds={wishlistIds}
                priorityCount={firstProductSectionKey === "bestSellers" ? 2 : 0}
                showBestSellerBadge={false}
                className={BEST_SELLER_ROWS}
              />
            </Reveal>
        </section>
      ) : null,

    deals:
      productLists.deals.length >= MIN_RAIL_ITEMS ? (
        <section className="shop-container shop-section" data-plain>
          <SectionHeading
            title={content.deals.title}
            subtitle={content.deals.subtitle}
            ctaLabel={content.deals.ctaLabel}
            ctaHref={content.deals.ctaHref}
          />
          <Reveal>
            <ProductRail products={productLists.deals} wishlistedIds={wishlistIds} />
          </Reveal>
        </section>
      ) : null,

    // Personalized when signed in; gracefully falls back to best-seller/
    // featured picks for guests (recommendedForYou's topUp()) — never gated
    // behind login, so first-time visitors still see a populated homepage.
    // RecommendedProducts renders null internally when empty, so this never
    // leaves a blank padded section behind.
    recommended: (
      <RecommendedProducts
        title={content.recommended.title}
        subtitle={content.recommended.subtitle}
        excludeProductIds={[...shownIds]}
        layout="rail"
        className="shop-container shop-section"
      />
    ),

    trending:
      trendingFresh.length >= MIN_RAIL_ITEMS ? (
        <section className="shop-container shop-section" data-plain>
          <SectionHeading
            title={content.trending.title}
            subtitle={content.trending.subtitle}
          />
          <Reveal>
            <RecoClickArea source="trending">
              <ProductRail products={trendingFresh} wishlistedIds={wishlistIds} />
            </RecoClickArea>
          </Reveal>
        </section>
      ) : null,

    combos:
      combos.length > 0 ? (
        <section className="border-y border-border">
          <div className="shop-container shop-section space-y-12 max-sm:space-y-9">
            <SectionHeading
              title={content.combos.title}
              subtitle={content.combos.subtitle}
            />
            {combos.map((combo) => (
              <div key={combo.key}>
                <h3 className="mb-5 font-heading text-subheading font-medium">
                  {combo.title}
                  <span className="ml-2 font-sans text-sm font-normal tracking-normal text-muted-foreground">
                    {combo.description}
                  </span>
                </h3>
                <Reveal>
                  <RecoClickArea source={`combo:${combo.key}`}>
                    <ProductGrid products={combo.products} wishlistedIds={wishlistIds} />
                  </RecoClickArea>
                </Reveal>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    whyChooseUs: <HomeWhyChooseUs content={content.whyChooseUs} />,

    testimonials: <HomeTestimonials content={content.testimonials} />,

    aiBanner: <HomeAiBanner content={content.aiBanner} />,

    story: <StoryBand />,

    journal: <JournalSection />,
  };

  const visible = sectionOrder.filter((s) => s.enabled && sections[s.key] != null);
  const hasStories = visible.some((s) => s.key === "stories");

  // Trust section renders right below the hero banner (or the hero slider if the
  // banner is hidden, else the first section). Admin-toggleable; always additive.
  const trustAfterKey = growth.trustEnabled
    ? visible.find((s) => s.key === "hero")?.key ??
      visible.find((s) => s.key === "heroSlider")?.key ??
      visible[0]?.key
    : null;

  // Promotions come after the shopper has met the range: Spin & Win follows
  // Best sellers (else the hero, else the top of the page), and the slider
  // spotlight follows the last product section. The homeTop banner stays under
  // the brand hero, so the first screen is the brand, not a promotion.
  const heroKey = visible.find((s) => s.key === "hero" || s.key === "heroSlider")?.key;
  const spinAfterKey = visible.some((s) => s.key === "bestSellers") ? "bestSellers" : heroKey;
  const spinBand = (
    <SpinEntryBand source="home" className={spinAfterKey === heroKey ? "py-4 sm:py-6" : undefined} />
  );
  const bannerNode = <BannerStrip position="homeTop" fullBleed className="py-6" />;
  const spotlightNode = sliderAsSpotlight ? <SpotlightBand slides={slideViews} /> : null;
  const productKeys = new Set<HomeSectionKey>(["bestSellers", "deals", "featured"]);
  const spotlightAfterKey = visible.filter((s) => productKeys.has(s.key)).at(-1)?.key ?? heroKey;

  const showcaseNode = showcase.enabled ? (
    <Showcase3D items={showcase.items} />
  ) : null;

  // The static "hero" block normally carries the page's one <h1>; heroSlider's
  // per-slide heading is deliberately an <h2> (every slide renders in the DOM
  // for the carousel track, so an <h1> there would duplicate per slide). When
  // "hero" is off (the default now, to avoid the stacked-hero redundancy) this
  // keeps exactly one real <h1> on the page for SEO/a11y without an extra
  // visible heading.
  const needsFallbackH1 = !visible.some((s) => s.key === "hero" || s.key === "heroSlider");

  return (
    <>
      {needsFallbackH1 && <h1 className="sr-only">Nutriyet — Authentic Indian foods, rooted in tradition</h1>}
      {/* When stories are hidden, the showcase + banner sit at the top. */}
      {!hasStories && (
        <>
          {showcaseNode}
          {!heroKey && bannerNode}
          {!spinAfterKey && spinBand}
        </>
      )}
      {visible.map((s) => (
        <Fragment key={s.key}>
          {sections[s.key]}
          {/* Stories stay on top; the 3D showcase sits right below them. */}
          {s.key === "stories" && showcaseNode}
          {s.key === "stories" && !heroKey && bannerNode}
          {s.key === "stories" && !spinAfterKey && spinBand}
          {s.key === trustAfterKey && <TrustSection />}
          {s.key === heroKey && bannerNode}
          {s.key === spinAfterKey && spinBand}
          {s.key === spotlightAfterKey && spotlightNode}
        </Fragment>
      ))}
    </>
  );
}
