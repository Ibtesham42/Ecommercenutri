import Link from "next/link";
import { ArrowRight, Check, Minus, ImageIcon, Quote } from "lucide-react";
import { PageBreadcrumb } from "@/components/storefront/page-breadcrumb";
import { BlurImage } from "@/components/storefront/blur-image";
import { SectionHeading } from "@/components/storefront/section-heading";
import { CategoryShowcase } from "@/components/storefront/home/category-showcase";
import { ProductRail } from "@/components/storefront/product-card";
import { MithilaFish, KachniRule } from "@/components/storefront/mithila-fish";
import { MithilaBorder } from "@/components/storefront/about/mithila-border";
import { Reveal } from "@/components/storefront/reveal";
import { SocialIcon, InstagramIcon } from "@/components/storefront/social-icons";
import {
  memberReady,
  paragraphs,
  sectionBlocker,
  type AboutContent,
  type AboutSectionKey,
  type TeamMember,
} from "@/lib/about-content";
import { profileHandle, socialLabel, type SocialLink } from "@/lib/social-links";
import type { getAboutStory, StoryPhoto } from "@/lib/queries/about";
import { cn } from "@/lib/utils";

type Story = Awaited<ReturnType<typeof getAboutStory>>;

/** Section → in-page anchor (hero/CTA buttons may link to these). */
const ANCHORS: Record<AboutSectionKey, string> = {
  story: "story",
  mithila: "roots",
  founder: "founder",
  team: "team",
  mission: "mission",
  philosophy: "philosophy",
  quality: "quality",
  gallery: "behind-the-brand",
  social: "follow",
  pantry: "pantry",
  products: "shop-makhana",
  cta: "shop",
};

const primaryBtn =
  "inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50";
const ghostBtn =
  "inline-flex h-12 items-center rounded-md border border-foreground/25 px-5 text-[15px] font-medium transition-colors outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring/50";

function SmartLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  if (/^https:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function Eyebrow({ children, tone = "haldi" }: { children: React.ReactNode; tone?: "haldi" | "deep" }) {
  if (!children) return null;
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] uppercase",
        tone === "deep" ? "text-haldi" : "text-haldi-text",
      )}
    >
      <MithilaFish className="shrink-0 text-gold" />
      {children}
    </p>
  );
}

function Paras({ text, className }: { text: string; className?: string }) {
  const ps = paragraphs(text);
  if (!ps.length) return null;
  return (
    <div className={cn("space-y-4", className)}>
      {ps.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/** Preview-only marker for content the owner still has to supply. */
function Placeholder({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "rounded-lg border border-dashed border-haldi-text/50 bg-haldi-wash/60 px-4 py-3 text-sm text-haldi-text",
        className,
      )}
    >
      <span className="font-semibold">Placeholder · </span>
      {children}
    </p>
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Arch portrait (Mithila temple-arch frame) — the photo, a monogram, or a preview placeholder. */
function Portrait({
  photo,
  name,
  sizes,
  placeholder,
  className,
}: {
  photo: { url: string; alt: string };
  name: string;
  sizes: string;
  placeholder?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[4/5] overflow-hidden rounded-t-full bg-haldi-wash",
        placeholder && "border-2 border-dashed border-haldi-text/40 bg-haldi-wash/50",
        className,
      )}
    >
      {photo.url ? (
        <BlurImage src={photo.url} alt={photo.alt || name} fill sizes={sizes} className="object-cover" />
      ) : placeholder ? (
        <span className="absolute inset-0 grid place-items-center text-center text-xs font-medium text-haldi-text">
          <span>
            <ImageIcon aria-hidden className="mx-auto mb-1.5 size-5" />
            Photo to come
          </span>
        </span>
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center font-heading text-[2.5rem] text-primary/70"
        >
          {initials(name) || <MithilaFish className="scale-150 text-gold" />}
        </span>
      )}
      {!placeholder && <span aria-hidden className="pointer-events-none absolute inset-2 rounded-t-full border border-gold/60" />}
    </div>
  );
}

/** Tiny Mithila-style divider: two gold hairlines around a diamond. */
function DiamondRule({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex items-center gap-1.5", className)}>
      <span className="h-px w-5 bg-gold/60" />
      <span className="size-1.5 rotate-45 bg-gold/80" />
      <span className="h-px w-5 bg-gold/60" />
    </span>
  );
}

function TeamCard({ m, index, preview }: { m: TeamMember; index: number; preview: boolean }) {
  const ready = memberReady(m);
  const name = m.name.trim() || `Team member ${index + 1}`;
  return (
    <li
      className={cn(
        // Phones: a compact row — arch portrait left, everything else beside it.
        // md+: portrait on top, centred text, one balanced column per person.
        "grid grid-cols-[5.75rem_minmax(0,1fr)] items-start gap-x-4 py-6 first:pt-0 last:pb-0 min-[400px]:grid-cols-[6.5rem_minmax(0,1fr)] min-[400px]:gap-x-5 md:grid-cols-1 md:content-start md:py-0 md:text-center",
        !ready && "opacity-90",
      )}
    >
      <Portrait
        photo={m.photo}
        name={m.name}
        placeholder={preview && !ready}
        sizes="(min-width: 768px) 16rem, 7rem"
        className="md:mx-auto md:w-full md:max-w-[15.5rem]"
      />
      <div className="min-w-0 md:mt-6">
        <h3 className="font-heading text-xl leading-tight font-medium text-foreground md:text-[1.5rem]">{name}</h3>
        {m.role.trim() ? (
          <p className="mt-1.5 text-[12px] leading-snug font-semibold tracking-[0.1em] text-haldi-text uppercase md:min-h-[2lh] md:text-[12.5px] xl:min-h-0">
            {m.role}
          </p>
        ) : preview ? (
          <p className="mt-1.5 text-xs text-muted-foreground italic">Designation to be added</p>
        ) : null}
        <DiamondRule className="mt-3 md:justify-center" />
        {m.bio.trim() ? (
          <p className="mt-3 text-[14px] leading-relaxed text-foreground/80 md:mx-auto md:max-w-[19rem] md:text-[15px]">{m.bio}</p>
        ) : preview ? (
          <Placeholder className="mt-3">
            {ready ? "Add a short description." : "Add a name, photo and short description in Admin → About page → Team."}
          </Placeholder>
        ) : null}
      </div>
    </li>
  );
}

export function AboutView({
  content: c,
  story,
  socials,
  wishlistIds,
  address,
  preview = false,
}: {
  content: AboutContent;
  story: Story;
  socials: SocialLink[];
  wishlistIds?: Set<string>;
  address?: string | null;
  /** Admin preview: shows placeholders for sections still waiting on content. */
  preview?: boolean;
}) {
  const { gallery: productGallery, guide, recipe, makhana, makhanaCategory } = story;
  const makhanaHref = makhanaCategory ? `/categories/${makhanaCategory.slug}` : "/products";

  // Which sections render (in order). Live: enabled AND ready. Preview: enabled.
  const order = c.sections.filter((s) => {
    if (!s.enabled) return false;
    if (s.key === "pantry") return story.categories.length > 0;
    if (s.key === "products") return makhana.length >= 3;
    return preview || sectionBlocker(c, s.key, socials.length) === null;
  });
  const shownAnchors = new Set(order.map((s) => `#${ANCHORS[s.key]}`));
  const linkOk = (href: string) => href && (!href.startsWith("#") || shownAnchors.has(href));

  // Hero: the owner's image, else the brand's own product photography.
  const autoMain: StoryPhoto | null = productGallery[1] ?? productGallery[0] ?? null;
  const heroMain: StoryPhoto | null = c.hero.image.url ? { src: c.hero.image.url, alt: c.hero.image.alt } : autoMain;
  const heroInset: StoryPhoto | null = c.hero.image.url ? null : productGallery[1] ? productGallery[0] : null;
  const heroPrimaryHref = c.hero.primaryHref || makhanaHref;

  const journey = [
    {
      title: "From the pond",
      desc: "Makhana is the seed of a water lily that grows in the ponds and wetlands of north Bihar. The seeds are gathered from the water.",
      photo: guide ? { src: guide.coverImage, alt: "Makhana seeds gathered from a pond" } : null,
      credit: guide ? { label: "From our journal", href: `/blog/${guide.slug}` } : null,
    },
    {
      title: "To the pop",
      desc: "Dried and then roasted, the hard seeds pop open into the light, white puffs known as phool makhana.",
      photo: (() => {
        const others = makhana.filter((m) => m.id !== story.lead?.id && m.images[0]);
        const p = others.find((m) => /plain|phool|regular/i.test(m.name)) ?? others[0];
        return p ? { src: p.images[0].url, alt: p.images[0].alt ?? p.name } : (productGallery[0] ?? null);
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

  const instagram = socials.find((s) => s.platform === "instagram");
  const igHandle = instagram ? profileHandle(instagram.url) : null;
  const otherSocials = socials.filter((s) => s !== instagram);
  const visibleMembers = c.team.members.filter((m) => (preview ? m.visible : memberReady(m)));

  const instagramCard = (className?: string) =>
    instagram ? (
      <a
        href={instagram.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("group relative block rounded-2xl bg-card p-6 text-foreground shadow-elev-2 outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-gold/60 motion-safe:hover:-translate-y-0.5 sm:p-8", className)}
      >
        <span className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-haldi text-haldi-foreground">
            <InstagramIcon className="size-7" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">{socialLabel(instagram)}</span>
            <span className="block truncate font-heading text-[1.375rem] leading-tight font-medium sm:text-2xl">
              {igHandle ?? "Our official profile"}
            </span>
          </span>
        </span>
        <span className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-[15px] font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
          Follow on Instagram <ArrowRight className="size-4" aria-hidden />
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ) : null;

  const sections: Record<AboutSectionKey, () => React.ReactNode> = {
    // ------------------------------------------------ Why we exist ------
    story: () => (
      <section id="story" aria-labelledby="story-title" className="scroll-mt-24 shop-container shop-section">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <Eyebrow>{c.story.eyebrow}</Eyebrow>
            <h2 id="story-title" className="mt-4 font-heading text-title font-medium text-balance text-foreground">
              {c.story.title}
            </h2>
          </div>
          <div className="max-w-2xl">
            <Paras text={c.story.body} className="text-base leading-relaxed text-foreground/80 sm:text-[17px]" />
            {(c.story.whyTitle.trim() || c.story.whyBody.trim()) && (
              <div className="mt-8 border-l-2 border-haldi pl-5 sm:pl-6">
                {c.story.whyTitle.trim() && (
                  <h3 className="font-heading text-xl font-medium text-foreground sm:text-[1.375rem]">{c.story.whyTitle}</h3>
                )}
                <Paras text={c.story.whyBody} className="mt-2 text-base leading-relaxed text-foreground/80" />
              </div>
            )}
          </div>
        </div>
      </section>
    ),

    // ------------------------------------------------ Mithila roots -----
    mithila: () => (
      <section id="roots" aria-labelledby="roots-title" className="scroll-mt-24 bg-surface-deep text-surface-deep-foreground">
        <div className="shop-container shop-section">
          <div
            className={cn(
              "grid gap-8 lg:gap-16",
              c.mithila.image.url ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center" : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end",
            )}
          >
            <div>
              <Eyebrow tone="deep">{c.mithila.eyebrow}</Eyebrow>
              <h2 id="roots-title" className="mt-4 font-heading text-title font-medium text-balance">
                {c.mithila.title}
              </h2>
              {c.mithila.image.url && (
                <Paras text={c.mithila.body} className="mt-6 max-w-2xl text-base leading-relaxed text-surface-deep-foreground/80 sm:text-[17px]" />
              )}
            </div>
            {c.mithila.image.url ? (
              <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full ring-1 ring-gold/40">
                  <BlurImage src={c.mithila.image.url} alt={c.mithila.image.alt} fill sizes="(min-width: 1024px) 38vw, 90vw" className="object-cover" />
                </div>
              </figure>
            ) : (
              <Paras text={c.mithila.body} className="max-w-2xl text-base leading-relaxed text-surface-deep-foreground/80 sm:text-[17px]" />
            )}
          </div>

          {c.mithila.showJourney && (
            <>
              {/* Phones: a swipe row; sm+: three columns. */}
              <ol className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:mt-14 lg:gap-8 [&::-webkit-scrollbar]:hidden">
                {journey.map((s, i) => (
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
                          className="mt-2 inline-flex min-h-11 items-center text-xs text-surface-deep-foreground/60 underline decoration-current/40 underline-offset-4 hover:text-surface-deep-foreground"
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
                  className="mt-8 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-haldi underline decoration-haldi/40 underline-offset-[6px] hover:decoration-haldi lg:mt-10"
                >
                  Read our makhana guide <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </>
          )}
        </div>
        <MithilaBorder id="about-border-roots" className="text-gold/50" />
      </section>
    ),

    // ------------------------------------------------ Founder message ---
    founder: () => {
      const hasPhoto = Boolean(c.founder.photo.url);
      const showPortrait = hasPhoto || preview;
      return (
        <section id="founder" aria-labelledby="founder-title" className="scroll-mt-24 bg-haldi-wash">
          <div className="shop-container shop-section">
            <div
              className={cn(
                "mx-auto grid max-w-5xl gap-10",
                showPortrait ? "md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center md:gap-14 lg:gap-20" : "max-w-3xl text-center",
              )}
            >
              {showPortrait && (
                <Portrait
                  photo={c.founder.photo}
                  name={c.founder.name}
                  placeholder={preview && !hasPhoto}
                  sizes="(min-width: 768px) 34vw, 75vw"
                  className="mx-auto w-[72%] max-w-[22rem] md:w-full"
                />
              )}
              <div>
                <div className={cn(!showPortrait && "flex justify-center")}>
                  <Eyebrow>{c.founder.eyebrow}</Eyebrow>
                </div>
                <h2 id="founder-title" className="mt-4 font-heading text-[1.75rem] leading-tight font-medium text-balance text-foreground sm:text-[2.25rem]">
                  {c.founder.title}
                </h2>
                {c.founder.message.trim() ? (
                  <div className="relative mt-6">
                    <Quote aria-hidden className={cn("size-8 text-gold/70", !showPortrait && "mx-auto")} strokeWidth={1.25} />
                    <Paras
                      text={c.founder.message}
                      className="mt-3 font-heading text-[1.1875rem] leading-[1.55] text-foreground/90 sm:text-[1.3125rem]"
                    />
                  </div>
                ) : (
                  preview && <Placeholder className="mt-6">Write the founder message in Admin → About page → Founder.</Placeholder>
                )}
                {(c.founder.name.trim() || c.founder.role.trim()) && (
                  <p className="mt-6 text-[15px]">
                    {c.founder.name.trim() && <span className="font-heading text-lg font-medium text-foreground">{c.founder.name}</span>}
                    {c.founder.role.trim() && <span className="block text-xs font-semibold tracking-[0.16em] text-haldi-text uppercase">{c.founder.role}</span>}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    },

    // ------------------------------------------------ Team --------------
    team: () => (
      <section id="team" aria-labelledby="team-title" className="scroll-mt-24 shop-container shop-section">
        <div className="mx-auto max-w-2xl text-center">
          <KachniRule className="mx-auto max-w-[12rem]" />
          <p className="eyebrow mt-6">{c.team.eyebrow}</p>
          <h2 id="team-title" className="mt-3 font-heading text-title font-medium text-balance text-foreground">
            {c.team.title}
          </h2>
          {c.team.intro.trim() && <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-[17px]">{c.team.intro}</p>}
        </div>
        <ul
          className={cn(
            // Phones: hairline-separated rows; md+: columns with generous gutters.
            "mx-auto mt-8 grid max-w-xl divide-y divide-border sm:mt-12 md:max-w-5xl md:gap-x-10 md:gap-y-14 md:divide-y-0 lg:gap-x-14 xl:max-w-6xl",
            visibleMembers.length === 1 ? "md:max-w-sm" : visibleMembers.length === 2 ? "md:max-w-3xl md:grid-cols-2" : "md:grid-cols-3",
          )}
        >
          {visibleMembers.map((m) => (
            <TeamCard key={m.id} m={m} index={c.team.members.indexOf(m)} preview={preview} />
          ))}
        </ul>
      </section>
    ),

    // ------------------------------------------------ Mission & vision --
    mission: () => {
      const items = [
        { title: "Our mission", text: c.mission.mission, tone: "bg-brand-wash" },
        { title: "Our vision", text: c.mission.vision, tone: "bg-leaf-wash" },
      ].filter((i) => i.text.trim() || preview);
      return (
        <section id="mission" aria-labelledby="mission-title" className="scroll-mt-24 shop-container shop-section">
          <div className="max-w-2xl">
            <p className="eyebrow">{c.mission.eyebrow}</p>
            <h2 id="mission-title" className="mt-3 font-heading text-title font-medium text-balance text-foreground">
              {c.mission.title}
            </h2>
          </div>
          <div className={cn("mt-8 grid gap-4 sm:mt-10 md:gap-6", items.length > 1 ? "md:grid-cols-2" : "max-w-3xl")}>
            {items.map((i) => (
              <div key={i.title} className={cn("rounded-2xl p-6 sm:p-8", i.tone)}>
                <h3 className="font-heading text-xl font-medium text-foreground">{i.title}</h3>
                {i.text.trim() ? (
                  <Paras text={i.text} className="mt-3 text-base leading-relaxed text-foreground/80 sm:text-[17px]" />
                ) : (
                  <Placeholder className="mt-3">Write this in Admin → About page → Mission & vision.</Placeholder>
                )}
              </div>
            ))}
          </div>
          {c.mission.values.length > 0 && (
            <div className="mt-12 sm:mt-14">
              {c.mission.valuesTitle.trim() && (
                <h3 className="font-heading text-xl font-medium text-foreground sm:text-[1.375rem]">{c.mission.valuesTitle}</h3>
              )}
              <ol className="mt-5 grid grid-cols-2 gap-x-5 sm:gap-x-8 lg:grid-cols-4">
                {c.mission.values.map((v, i) => (
                  <li key={`${v.title}-${i}`} className="border-t border-border py-4 sm:grid sm:grid-cols-[2.25rem_minmax(0,1fr)] sm:gap-x-2">
                    <span className="block font-heading text-base leading-tight text-haldi-text tabular-nums sm:text-lg">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="mt-1 text-[15px] leading-snug font-semibold text-foreground sm:mt-0">{v.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      );
    },

    // ------------------------------------------------ Philosophy --------
    philosophy: () => (
      <section id="philosophy" aria-labelledby="philosophy-title" className="scroll-mt-24 shop-container shop-section">
        <div className="mx-auto max-w-4xl text-center">
          <KachniRule className="mx-auto max-w-xs" />
          <p className="eyebrow mt-6">{c.philosophy.eyebrow}</p>
          <h2 id="philosophy-title" className="sr-only">
            {c.philosophy.eyebrow || "Our philosophy"}
          </h2>
          {c.philosophy.quote.trim() && (
            <blockquote className="mt-5 font-heading text-[1.875rem] leading-[1.12] font-normal tracking-[-0.015em] text-balance text-foreground sm:text-[2.5rem] lg:text-[3rem]">
              {c.philosophy.quote}
            </blockquote>
          )}
          <Paras text={c.philosophy.body} className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-[17px]" />
        </div>
        {c.philosophy.promise.length > 0 && (
          <p className="mx-auto mt-10 max-w-3xl text-center font-heading text-xl leading-snug text-balance text-foreground sm:mt-12 sm:text-[1.625rem]">
            {c.philosophy.promise.map((p) => (
              <span key={p} className="inline-block px-1.5">
                {p}
                <span aria-hidden className="text-haldi">.</span>
              </span>
            ))}
          </p>
        )}
        {(c.philosophy.dont.length > 0 || c.philosophy.do.length > 0) && (
          <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:mt-14 md:grid-cols-2 md:gap-6">
            {c.philosophy.dont.length > 0 && (
              <div className="rounded-2xl bg-oat p-6 sm:p-8">
                <h3 className="font-heading text-xl font-medium">What we don&apos;t do</h3>
                <ul className="mt-5 space-y-3.5">
                  {c.philosophy.dont.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-foreground/80">
                      <Minus aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" strokeWidth={2} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {c.philosophy.do.length > 0 && (
              <div className="rounded-2xl bg-leaf-wash p-6 sm:p-8">
                <h3 className="font-heading text-xl font-medium">What we believe in</h3>
                <ul className="mt-5 space-y-3.5">
                  {c.philosophy.do.map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
                      <Check aria-hidden className="mt-1 size-4 shrink-0 text-leaf-text" strokeWidth={2.25} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    ),

    // ------------------------------------------------ Quality -----------
    quality: () => (
      <section id="quality" aria-labelledby="quality-title" className="scroll-mt-24 bg-leaf-wash">
        <div className="shop-container shop-section">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <p className="eyebrow">{c.quality.eyebrow}</p>
              <h2 id="quality-title" className="mt-3 font-heading text-title font-medium text-balance">
                {c.quality.title}
              </h2>
              <Paras text={c.quality.body} className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-[17px]" />
              {c.quality.note.trim() && (
                <p className="mt-6 max-w-md border-l-2 border-leaf/40 pl-4 text-sm leading-relaxed text-foreground/75">{c.quality.note}</p>
              )}
            </div>
            {c.quality.steps.length > 0 && (
              <ol className="grid gap-x-8 sm:grid-cols-2">
                {c.quality.steps.map((j, i) => (
                  <li key={`${j.title}-${i}`} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-t border-leaf/25 py-5">
                    <span className="font-heading text-2xl leading-none text-leaf-text tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-foreground">{j.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{j.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    ),

    // ------------------------------------------------ Behind the brand --
    gallery: () => {
      const photos = c.gallery.photos.filter((p) => p.url);
      return (
        <section id="behind-the-brand" aria-labelledby="gallery-title" className="scroll-mt-24 shop-container shop-section">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <div>
              <Eyebrow>{c.gallery.eyebrow}</Eyebrow>
              <h2 id="gallery-title" className="mt-4 font-heading text-title font-medium text-balance text-foreground">
                {c.gallery.title}
              </h2>
            </div>
            {c.gallery.intro.trim() && <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">{c.gallery.intro}</p>}
          </div>
          {photos.length ? (
            // Even grid of 4:5 frames, last row centred (never a ragged hole):
            // 4 or 8 photos → rows of four from tablet up; 2 → a pair; else threes.
            <ul
              className={cn(
                "mx-auto mt-8 flex flex-wrap justify-center gap-3 sm:mt-12 sm:gap-4 lg:gap-5",
                photos.length === 2 && "max-w-4xl",
                photos.length === 1 && "max-w-md",
              )}
            >
              {photos.map((p) => (
                <li
                  key={p.id}
                  className={cn(
                    photos.length === 1
                      ? "basis-full"
                      : photos.length === 2
                        ? "basis-[calc(50%-0.375rem)] sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(50%-0.625rem)]"
                        : photos.length % 4 === 0
                          ? "basis-[calc(50%-0.375rem)] sm:basis-[calc(50%-0.5rem)] md:basis-[calc(25%-0.75rem)] lg:basis-[calc(25%-0.9375rem)]"
                          : "basis-[calc(50%-0.375rem)] sm:basis-[calc(50%-0.5rem)] md:basis-[calc(33.333%-0.6667rem)] lg:basis-[calc(33.333%-0.8334rem)]",
                  )}
                >
                  <figure>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                      <BlurImage
                        src={p.url}
                        alt={p.alt}
                        fill
                        sizes={
                          photos.length === 1
                            ? "28rem"
                            : photos.length === 2
                              ? "(min-width: 896px) 28rem, 50vw"
                              : photos.length % 4 === 0
                                ? "(min-width: 768px) 25vw, 50vw"
                                : "(min-width: 768px) 33vw, 50vw"
                        }
                        className="object-cover"
                      />
                    </div>
                    {p.caption.trim() && <figcaption className="mt-2 text-[13px] leading-snug text-muted-foreground">{p.caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          ) : (
            <Placeholder className="mt-8">Add real product, kitchen or team photographs in Admin → About page → Behind the brand.</Placeholder>
          )}
        </section>
      );
    },

    // ------------------------------------------------ Follow ------------
    social: () => (
      <section id="follow" aria-labelledby="follow-title" className="scroll-mt-24 shop-container shop-section">
        <div className="overflow-hidden rounded-2xl bg-surface-deep text-surface-deep-foreground">
          <MithilaBorder id="about-border-follow" className="text-gold/50" />
          <div className="grid gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16 lg:px-14 lg:py-16">
            <div>
              <Eyebrow tone="deep">{c.social.eyebrow}</Eyebrow>
              <h2 id="follow-title" className="mt-4 font-heading text-[1.75rem] leading-tight font-medium text-balance sm:text-[2.25rem]">
                {c.social.title}
              </h2>
              {c.social.intro.trim() && (
                <p className="mt-4 max-w-lg text-base leading-relaxed text-surface-deep-foreground/75 sm:text-[17px]">{c.social.intro}</p>
              )}
              {instagramCard("mt-7 lg:hidden")}
              {socials.length === 0 && preview && (
                <Placeholder className="mt-6">Add and enable your official links in Admin → About page → Social links.</Placeholder>
              )}
              {otherSocials.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Our social channels">
                  {otherSocials.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-surface-deep-foreground/25 px-4 text-sm font-medium transition-colors outline-none hover:border-surface-deep-foreground/60 hover:bg-white/5 focus-visible:ring-[3px] focus-visible:ring-gold/50"
                      >
                        <SocialIcon platform={s.platform} className="size-4 text-haldi" />
                        {socialLabel(s)}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {instagramCard("max-lg:hidden")}
          </div>
        </div>
      </section>
    ),

    // ------------------------------------------------ Pantry ------------
    pantry: () => (
      <section id="pantry" aria-label={c.pantry.eyebrow || "Shop by category"} className="scroll-mt-24 bg-brand-wash">
        <div className="shop-container shop-section">
          <SectionHeading eyebrow={c.pantry.eyebrow} title={c.pantry.title} subtitle={c.pantry.subtitle} ctaLabel="Shop all" ctaHref="/products" />
          <CategoryShowcase
            categories={story.categories.slice(0, 5).map((cat) => ({
              slug: cat.slug,
              name: cat.name,
              image: cat.image,
              count: cat._count.products,
            }))}
          />
        </div>
      </section>
    ),

    // ------------------------------------------------ Products ----------
    products: () => (
      <section id="shop-makhana" aria-label={c.products.title || "Makhana"} className="scroll-mt-24 shop-container shop-section">
        <SectionHeading
          eyebrow={c.products.eyebrow}
          title={c.products.title}
          subtitle={c.products.subtitle}
          ctaLabel={`Shop ${makhana.length >= 8 ? "all " : ""}makhana`}
          ctaHref={makhanaHref}
        />
        <ProductRail products={makhana} wishlistedIds={wishlistIds} />
      </section>
    ),

    // ------------------------------------------------ Closing CTA -------
    cta: () => (
      <section id="shop" aria-label="Shop Nutriyet" className="scroll-mt-24 shop-container pt-2 pb-14 lg:pb-20">
        <div className="flex flex-col items-start gap-5 rounded-2xl bg-haldi-wash px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p className="max-w-xl font-heading text-[1.5rem] leading-snug text-balance sm:text-[1.75rem]">
            {c.cta.title} {c.cta.accent.trim() && <em className="italic text-primary">{c.cta.accent}</em>}
          </p>
          <div className="flex flex-wrap gap-3">
            {c.cta.primaryLabel.trim() && linkOk(c.cta.primaryHref) && (
              <SmartLink href={c.cta.primaryHref} className={primaryBtn}>
                {c.cta.primaryLabel} <ArrowRight className="size-4" aria-hidden />
              </SmartLink>
            )}
            {c.cta.secondaryLabel.trim() && linkOk(c.cta.secondaryHref) && (
              <SmartLink href={c.cta.secondaryHref} className={ghostBtn}>
                {c.cta.secondaryLabel}
              </SmartLink>
            )}
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      {/* ---------------------------------------------------------- Hero -- */}
      <section aria-labelledby="about-title" className="relative isolate overflow-hidden bg-haldi-wash">
        <div className="shop-container grid grid-cols-[minmax(0,1fr)] gap-10 pt-5 pb-12 sm:pt-7 sm:pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:pb-20 xl:gap-24">
          <div className="lg:py-6">
            <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Our story" }]} />
            <div className="mt-8 sm:mt-12">
              <Eyebrow>{c.hero.eyebrow}</Eyebrow>
            </div>
            <h1
              id="about-title"
              className="mt-4 font-heading text-[2.125rem] leading-[1.04] font-semibold tracking-[-0.025em] text-balance text-foreground min-[375px]:text-[2.5rem] sm:text-[3.25rem] lg:text-[3.75rem] xl:text-[4.25rem]"
            >
              {c.hero.title}
              {c.hero.titleAccent.trim() && <em className="mt-1 block font-normal text-primary italic">{c.hero.titleAccent}</em>}
            </h1>
            {c.hero.intro.trim() && (
              <p className="mt-6 max-w-[36rem] text-base leading-relaxed text-foreground/80 sm:text-[17px] lg:text-lg">{c.hero.intro}</p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {c.hero.primaryLabel.trim() && (
                <SmartLink href={heroPrimaryHref} className={primaryBtn}>
                  {c.hero.primaryLabel} <ArrowRight className="size-4" aria-hidden />
                </SmartLink>
              )}
              {c.hero.secondaryLabel.trim() && linkOk(c.hero.secondaryHref) && (
                <SmartLink href={c.hero.secondaryHref} className={ghostBtn}>
                  {c.hero.secondaryLabel}
                </SmartLink>
              )}
            </div>
            <p className="mt-8 text-[13px] text-muted-foreground">
              A brand of Brand Mithila Ventures Private Limited
              {address ? ` · ${address}` : ""}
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
              {!c.hero.image.url && (
                <figcaption className={cn("mt-3 text-right text-xs text-muted-foreground", heroInset && "pl-[42%] lg:pl-[30%]")}>
                  Phool makhana, from our product photography
                </figcaption>
              )}
            </figure>
          )}
        </div>
        <MithilaBorder id="about-border-hero" className="text-gold/70" />
      </section>

      {order.map((s) => (
        <div key={s.key} data-about-section={s.key}>
          {sections[s.key]()}
        </div>
      ))}
    </>
  );
}
