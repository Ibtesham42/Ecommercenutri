import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { buildMetadata, breadcrumbSchema, organizationSchema, jsonLd } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { PageBreadcrumb } from "@/components/storefront/page-breadcrumb";
import { BlurImage } from "@/components/storefront/blur-image";
import { SectionHeading } from "@/components/storefront/section-heading";
import { CategoryShowcase } from "@/components/storefront/home/category-showcase";
import { ProductRail } from "@/components/storefront/product-card";
import { MithilaFish, KachniRule } from "@/components/storefront/mithila-fish";
import { MithilaBorder } from "@/components/storefront/about/mithila-border";
import { Reveal } from "@/components/storefront/reveal";
import { getAboutStory, type StoryPhoto } from "@/lib/queries/about";
import { getStoreSettings } from "@/lib/queries/settings";
import { getWishlistProductIds } from "@/lib/queries/wishlist";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Our story",
  description:
    "Nutriyet is an Indian food brand with roots in Bihar and Mithila — traditional makhana, desi spices " +
    "and everyday staples, thoughtfully prepared, honestly labelled and delivered across India.",
  path: "/about",
});

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: `About ${siteConfig.name}`,
  url: new URL("/about", siteConfig.url).toString(),
  mainEntity: organizationSchema(),
};

// All copy below is the brand's own wording (Workflow/BRAND STORY + Website
// Structure docs) or plain description of the food — no invented history,
// sourcing, certifications or health claims.
const PROMISE = ["Good ingredients", "Honest processing", "Authentic flavours", "Thoughtful packaging", "Reliable delivery"];

const WE_DONT = [
  "Hide ingredients behind confusing language.",
  "Make exaggerated health promises.",
  "Make blanket claims when products have different formulations.",
  "Make food more complicated than it needs to be.",
];
const WE_DO = [
  "Good ingredients, selected for each product.",
  "Processing that respects what each food needs.",
  "Clear information on every pack.",
  "Thoughtful packaging that protects the product.",
  "Customer care before, during and after an order.",
];

const JOURNEY = [
  { title: "Ingredient selection", desc: "Ingredients chosen to suit each individual product." },
  { title: "Responsible processing", desc: "Different foods need different handling — each gets its own approach." },
  {
    title: "Quality checks",
    desc: "Depending on the product: appearance, aroma, texture, taste, packaging integrity and batch details.",
  },
  { title: "Hygienic packaging", desc: "Packs chosen to help protect the food through storage and delivery." },
  { title: "Batch & date information", desc: "The applicable details are printed on the pack." },
  { title: "Storage & delivery", desc: "Careful handling through fulfilment — and real people to help once it arrives." },
];

export default async function AboutPage() {
  const [story, settings, wishlistIds] = await Promise.all([
    getAboutStory(),
    getStoreSettings(),
    getWishlistProductIds(),
  ]);
  const { gallery, guide, recipe, makhana, makhanaCategory } = story;
  // The hero leads with the styled makhana-thali shot when the gallery has one.
  const heroMain: StoryPhoto | null = gallery[1] ?? gallery[0] ?? null;
  const heroInset: StoryPhoto | null = gallery[1] ? gallery[0] : null;
  const makhanaHref = makhanaCategory ? `/categories/${makhanaCategory.slug}` : "/products";

  const steps = [
    {
      title: "From the pond",
      desc: "Makhana is the seed of a water lily that grows in the ponds and wetlands of north Bihar. The seeds are gathered from the water.",
      photo: guide ? { src: guide.coverImage, alt: "Makhana seeds gathered from a pond" } : null,
      credit: guide ? { label: "From our journal", href: `/blog/${guide.slug}` } : null,
    },
    {
      title: "To the pop",
      desc: "Dried and then roasted, the hard seeds pop open into the light, white puffs known as phool makhana.",
      // Another makhana product's main photo (main images are always the
      // product itself — never a label or certificate shot).
      photo: (() => {
        const others = makhana.filter((m) => m.id !== story.lead?.id && m.images[0]);
        // Plain makhana shows the popped seed best; any other makhana otherwise.
        const p = others.find((m) => /plain|phool|regular/i.test(m.name)) ?? others[0];
        return p ? { src: p.images[0].url, alt: p.images[0].alt ?? p.name } : (gallery[0] ?? null);
      })(),
      credit: null,
    },
    {
      title: "To your kitchen",
      desc: "Roasted with a little spice for a crunchy snack, or cooked into kheer and curries at home.",
      photo: recipe ? { src: recipe.coverImage, alt: "Makhana cooked in a home-style curry" } : null,
      credit: recipe ? { label: "From our recipes", href: `/blog/${recipe.slug}` } : null,
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(aboutSchema)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Our story", path: "/about" },
          ]),
        )}
      />

      {/* ---------------------------------------------------------- A. Hero -- */}
      <section aria-labelledby="about-title" className="relative isolate overflow-hidden bg-haldi-wash">
        <div className="shop-container grid grid-cols-[minmax(0,1fr)] gap-10 pt-5 pb-12 sm:pt-7 sm:pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:pb-20 xl:gap-24">
          <div className="lg:py-6">
            <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Our story" }]} />
            <p className="mt-8 flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-haldi-text uppercase sm:mt-12">
              <MithilaFish className="text-gold" />
              Our story
            </p>
            <h1
              id="about-title"
              className="mt-4 font-heading text-[2.125rem] leading-[1.04] font-semibold tracking-[-0.025em] text-balance text-foreground min-[375px]:text-[2.5rem] sm:text-[3.25rem] lg:text-[3.75rem] xl:text-[4.25rem]"
            >
              Born from the flavours of Mithila.
              <em className="mt-1 block font-normal text-primary italic">Built for the world.</em>
            </h1>
            <p className="mt-6 max-w-[36rem] text-base leading-relaxed text-foreground/80 sm:text-[17px] lg:text-lg">
              India has never needed an introduction to good food. Our kitchens, farms, local markets and
              family recipes carry generations of knowledge about ingredients and flavour. Nutriyet was born
              from a simple belief: these foods deserve to be discovered, enjoyed and trusted far beyond where
              they come from.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={makhanaHref}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                Shop makhana <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href="#makhana"
                className="inline-flex h-12 items-center rounded-md border border-foreground/25 px-5 text-[15px] font-medium transition-colors outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                The makhana story
              </a>
            </div>
            <p className="mt-8 text-[13px] text-muted-foreground">
              A brand of Brand Mithila Ventures Private Limited
              {settings.address ? ` · ${settings.address}` : ""}
            </p>
          </div>

          {heroMain && (
            <figure className="relative mx-auto w-full max-w-[26rem] sm:max-w-[30rem] lg:max-w-none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-muted shadow-[0_30px_60px_-34px_oklch(0.3_0.08_60/0.6)] lg:aspect-auto lg:h-[min(40rem,calc(100svh-10rem))] lg:min-h-[30rem]">
                <BlurImage
                  src={heroMain.src}
                  alt={heroMain.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 42vw, (min-width: 640px) 30rem, 100vw"
                  className="object-cover"
                />
                <span aria-hidden className="pointer-events-none absolute inset-2.5 rounded-t-full border border-gold/70" />
              </div>
              {heroInset && (
                <div className="absolute -bottom-5 left-3 w-[38%] overflow-hidden rounded-xl border-4 border-haldi-wash bg-muted shadow-elev-2 sm:left-0 lg:-left-10 lg:w-[34%]">
                  <div className="relative aspect-[3/4]">
                    <BlurImage src={heroInset.src} alt={heroInset.alt} fill sizes="(min-width: 1024px) 14vw, 38vw" className="object-cover" />
                  </div>
                </div>
              )}
              <figcaption className={cn("mt-3 text-right text-xs text-muted-foreground", heroInset && "pl-[42%] lg:pl-[30%]")}>
                Phool makhana, from our product photography
              </figcaption>
            </figure>
          )}
        </div>
        <MithilaBorder id="about-border-hero" className="text-gold/70" />
      </section>

      {/* ----------------------------------------- B. Traditional makhana -- */}
      <section id="makhana" aria-labelledby="makhana-title" className="scroll-mt-24 bg-surface-deep text-surface-deep-foreground">
        <div className="shop-container shop-section">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end lg:gap-16">
            <div>
              <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-haldi uppercase">
                <MithilaFish className="text-gold" />
                Traditional makhana
              </p>
              <h2 id="makhana-title" className="mt-4 font-heading text-title font-medium text-balance">
                The crunch that comes from Bihar.
              </h2>
            </div>
            <div className="max-w-2xl space-y-4 text-base leading-relaxed text-surface-deep-foreground/80 sm:text-[17px]">
              <p>
                Makhana — fox nuts, or phool makhana — has been grown in the Mithila region for generations.
                It is one of the most familiar foods of north Bihar: simple, light, and endlessly adaptable.
              </p>
              <p>
                We bring that heritage to your everyday kitchen, alongside desi spices and staples chosen with
                the same care.
              </p>
            </div>
          </div>

          {/* Phones: a swipe row; sm+: three columns. Plain utilities on purpose —
              the unlayered .scroll-rail would beat sm:grid. */}
          <ol className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:mt-14 lg:gap-8 [&::-webkit-scrollbar]:hidden">
            {steps.map((s, i) => (
              <li key={s.title} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <Reveal delay={i * 60}>
                  {s.photo && (
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5 ring-1 ring-gold/30 sm:aspect-[3/4] lg:aspect-[4/5]">
                      <BlurImage src={s.photo.src} alt={s.photo.alt} fill sizes="(min-width: 640px) 31vw, 78vw" className="object-cover" />
                    </div>
                  )}
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="font-heading text-2xl text-haldi tabular-nums">0{i + 1}</span>
                    <h3 className="font-heading text-xl font-medium">{s.title}</h3>
                  </div>
                  <p className="mt-2 text-[15px] leading-relaxed text-surface-deep-foreground/75">{s.desc}</p>
                  {s.credit && (
                    <Link
                      href={s.credit.href}
                      className="mt-2 inline-block text-xs text-surface-deep-foreground/60 underline decoration-current/40 underline-offset-4 hover:text-surface-deep-foreground"
                    >
                      Photo: {s.credit.label}
                    </Link>
                  )}
                </Reveal>
              </li>
            ))}
          </ol>

          {guide && (
            <Link
              href={`/blog/${guide.slug}`}
              className="mt-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-haldi underline decoration-haldi/40 underline-offset-[6px] hover:decoration-haldi lg:mt-12"
            >
              Read our makhana guide <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        <MithilaBorder id="about-border-makhana" className="text-gold/50" />
      </section>

      {/* ------------------------------------------------ C. Philosophy -- */}
      <section aria-labelledby="philosophy-title" className="shop-container shop-section">
        <div className="mx-auto max-w-4xl text-center">
          <KachniRule className="mx-auto max-w-xs" />
          <p className="eyebrow mt-6">Our philosophy</p>
          <h2 id="philosophy-title" className="sr-only">
            Our philosophy
          </h2>
          <blockquote className="mt-5 font-heading text-[1.875rem] leading-[1.12] font-normal tracking-[-0.015em] text-balance text-foreground sm:text-[2.5rem] lg:text-[3rem]">
            “Would we be happy serving this to our own family?”
          </blockquote>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            Every Nutriyet product begins with that one question. We bring together the richness of Indian food
            traditions and the care of modern food processing — and we don&apos;t believe in making food
            unnecessarily complicated.
          </p>
        </div>

        {/* The brand promise as the brand writes it: one line of full stops. */}
        <p className="mx-auto mt-10 max-w-3xl text-center font-heading text-xl leading-snug text-balance text-foreground sm:mt-12 sm:text-[1.625rem]">
          {PROMISE.map((p) => (
            <span key={p} className="inline-block px-1.5">
              {p}
              <span aria-hidden className="text-haldi">.</span>
            </span>
          ))}
        </p>

        <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:mt-14 md:grid-cols-2 md:gap-6">
          <div className="rounded-2xl bg-oat p-6 sm:p-8">
            <h3 className="font-heading text-xl font-medium">What we don&apos;t do</h3>
            <ul className="mt-5 space-y-3.5">
              {WE_DONT.map((t) => (
                <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-foreground/80">
                  <Minus aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" strokeWidth={2} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-leaf-wash p-6 sm:p-8">
            <h3 className="font-heading text-xl font-medium">What we believe in</h3>
            <ul className="mt-5 space-y-3.5">
              {WE_DO.map((t) => (
                <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-leaf-text" strokeWidth={2.25} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------- D. The pantry -- */}
      {story.categories.length > 0 && (
        <section aria-label="The Nutriyet pantry" className="bg-brand-wash">
          <div className="shop-container shop-section">
            <SectionHeading
              eyebrow="The Nutriyet pantry"
              title="Familiar foods, dependable every day."
              subtitle="Makhana, desi spices, moringa and everyday staples — each prepared the way it needs."
              ctaLabel="Shop all"
              ctaHref="/products"
            />
            <CategoryShowcase
              categories={story.categories.slice(0, 5).map((c) => ({
                slug: c.slug,
                name: c.name,
                image: c.image,
                count: c._count.products,
              }))}
            />
          </div>
        </section>
      )}

      {/* ---------------------------------------------- E. Commitment -- */}
      <section aria-labelledby="commitment-title" className="bg-leaf-wash">
        <div className="shop-container shop-section">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <p className="eyebrow">Our commitment</p>
              <h2 id="commitment-title" className="mt-3 font-heading text-title font-medium text-balance">
                Good food begins with trust.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                Quality begins with the ingredients we select and continues through processing, packaging,
                storage, fulfilment and customer support.
              </p>
              <p className="mt-6 max-w-md border-l-2 border-leaf/40 pl-4 text-sm leading-relaxed text-foreground/75">
                <span className="font-semibold text-foreground">On preservatives:</span> we don&apos;t make one
                blanket claim across the range. Where a product qualifies for &ldquo;no added preservatives&rdquo;,
                we say so on that product — always check its own ingredient list and pack.
              </p>
            </div>
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {JOURNEY.map((j, i) => (
                <li
                  key={j.title}
                  className={cn(
                    "grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-t border-leaf/25 py-5",
                    i >= 4 && "sm:border-b-0",
                  )}
                >
                  <span className="font-heading text-2xl leading-none text-leaf-text tabular-nums">0{i + 1}</span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-foreground">{j.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{j.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ F. Explore -- */}
      {makhana.length >= 3 && (
        <section aria-label="Start with makhana" className="shop-container shop-section">
          <SectionHeading
            eyebrow="Explore Nutriyet"
            title="Start with makhana."
            subtitle="Plain phool makhana for your kitchen, or roasted and seasoned, ready to snack."
            ctaLabel={`Shop ${makhana.length >= 8 ? "all " : ""}makhana`}
            ctaHref={makhanaHref}
          />
          <ProductRail products={makhana} wishlistedIds={wishlistIds} />
        </section>
      )}
      <section aria-label="Shop Nutriyet" className="shop-container pb-14 lg:pb-20">
        <div className="flex flex-col items-start gap-5 rounded-2xl bg-haldi-wash px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p className="max-w-xl font-heading text-[1.5rem] leading-snug text-balance sm:text-[1.75rem]">
            Rooted in tradition. <em className="italic text-primary">Made for today.</em>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Shop the pantry <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/blog"
              className="inline-flex h-12 items-center rounded-md border border-foreground/25 px-5 text-[15px] font-medium transition-colors outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Read the journal
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
