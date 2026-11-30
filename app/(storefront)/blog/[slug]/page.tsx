import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { buildMetadata, breadcrumbSchema, jsonLd } from "@/lib/seo";
import { sanitizeRichText } from "@/lib/sanitize";
import { siteConfig } from "@/config/site";
import { getAdjacentPosts, getBlogPost, getRelatedPosts } from "@/lib/queries/blog";
import { excerptRepeatsOpening, pantryKeyword, prepareArticleHtml, readingMinutes } from "@/lib/journal";
import { getProductsForKeyword } from "@/lib/queries/about";
import { getWishlistProductIds } from "@/lib/queries/wishlist";
import { ProductRail } from "@/components/storefront/product-card";
import { SectionHeading } from "@/components/storefront/section-heading";
import { PageBreadcrumb } from "@/components/storefront/page-breadcrumb";
import { ShareButtons } from "@/components/storefront/share-buttons";
import { TableOfContents } from "@/components/storefront/table-of-contents";
import { StoryMeta, StoryRow, TopicLabel } from "@/components/storefront/journal/journal-parts";
import { buildToc } from "@/lib/toc";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return buildMetadata({ title: "Article not found", noindex: true });
  return buildMetadata({
    title: post.title,
    description: post.excerpt ?? undefined,
    path: `/blog/${post.slug}`,
    image: post.coverImage ?? undefined,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  // The pantry item the story is about (tag first, then title) → its real products.
  const keyword = pantryKeyword(`${post.tag ?? ""} ${post.title}`);
  const [related, { previous, next }, storyProducts, wishlistIds] = await Promise.all([
    getRelatedPosts(post.slug, 3, post.tag),
    getAdjacentPosts(post.slug, post.publishedAt),
    keyword ? getProductsForKeyword(keyword) : Promise.resolve([]),
    getWishlistProductIds(),
  ]);

  const articleUrl = new URL(`/blog/${post.slug}`, siteConfig.url).toString();
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.coverImage ? new URL(post.coverImage, siteConfig.url).toString() : undefined,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    url: articleUrl,
    author: { "@type": "Organization", name: post.author ?? siteConfig.name, url: siteConfig.url },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: new URL(siteConfig.ogImage, siteConfig.url).toString(),
      },
    },
  };

  const { html, headings } = buildToc(prepareArticleHtml(sanitizeRichText(post.content), post.title));
  // Contents list the main sections only — recipe "Ingredients/Method" and FAQ
  // questions would bury the sections under dozens of repeats.
  const sections = headings.filter((h) => h.level === 2);
  const showToc = sections.length >= 3;
  const minutes = readingMinutes(post.content);
  const standfirst = post.excerpt && !excerptRepeatsOpening(post.excerpt, html) ? post.excerpt : null;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(articleSchema)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        )}
      />

      <article className="shop-container pt-5 pb-16 sm:pt-7 lg:pb-24">
        <div className="mx-auto max-w-5xl">
          <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Journal", href: "/blog" }, { name: post.title }]} />

          <header className="mt-8 max-w-4xl sm:mt-12">
            <TopicLabel tag={post.tag} />
            <h1 className="mt-4 font-heading text-[2rem] leading-[1.1] font-medium tracking-[-0.02em] text-balance text-foreground sm:text-[2.75rem] lg:text-[3.5rem]">
              {post.title}
            </h1>
            {standfirst && (
              <p className="mt-5 max-w-3xl font-heading text-lg leading-relaxed font-normal text-foreground/70 sm:text-xl">
                {standfirst}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-4">
              <StoryMeta post={{ ...post, minutes }} className="text-sm" />
              <ShareButtons url={articleUrl} title={post.title} image={post.coverImage} />
            </div>
          </header>

          {post.coverImage && (
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-xl bg-oat sm:mt-10 sm:aspect-[16/9]">
              <Image src={post.coverImage} alt={post.title} fill priority sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
            </div>
          )}

          <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-[minmax(0,42rem)_minmax(0,14rem)] lg:justify-between lg:gap-14">
            <div className="min-w-0">
              {showToc && (
                // Phones/tablets: a closed "In this article" — reading starts at once.
                <details className="group mb-10 rounded-xl bg-oat lg:hidden">
                  <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                    <span>
                      In this article <span className="font-normal text-muted-foreground">· {sections.length} sections</span>
                    </span>
                    <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                  </summary>
                  <TableOfContents headings={sections} className="rounded-t-none bg-transparent pt-0 [&>p]:hidden" />
                </details>
              )}

              <div className="rich-content journal-prose" dangerouslySetInnerHTML={{ __html: html }} />

              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                <Link
                  href="/blog"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  <ArrowLeft className="size-4" aria-hidden /> Back to the Journal
                </Link>
                <ShareButtons url={articleUrl} title={post.title} />
              </div>

              {(previous || next) && (
                <nav aria-label="More articles" className="mt-8 grid gap-3 sm:grid-cols-2">
                  {previous ? (
                    <Link
                      href={`/blog/${previous.slug}`}
                      className="group rounded-xl border border-border p-4 transition-colors outline-none hover:border-primary/40 hover:bg-brand-wash focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-5"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        <ArrowLeft aria-hidden className="size-3.5" /> Previous
                      </span>
                      <span className="mt-2 line-clamp-2 block font-heading text-[17px] leading-snug group-hover:text-primary">
                        {previous.title}
                      </span>
                    </Link>
                  ) : (
                    <span aria-hidden className="max-sm:hidden" />
                  )}
                  {next && (
                    <Link
                      href={`/blog/${next.slug}`}
                      className="group rounded-xl border border-border p-4 text-right transition-colors outline-none hover:border-primary/40 hover:bg-brand-wash focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-5"
                    >
                      <span className="flex items-center justify-end gap-1.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        Next <ArrowRight aria-hidden className="size-3.5" />
                      </span>
                      <span className="mt-2 line-clamp-2 block font-heading text-[17px] leading-snug group-hover:text-primary">
                        {next.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}
            </div>

            {showToc && (
              <aside className="max-lg:hidden">
                <div className="sticky top-28">
                  <TableOfContents headings={sections} variant="rail" />
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {/* From the story to the shelf: the real products this article is about. */}
      {storyProducts.length > 0 && keyword && (
        <section aria-label="Shop the story" className="border-t border-border">
          <div className="shop-container py-12 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-5xl">
              <SectionHeading
                eyebrow="Shop the story"
                title={`Our ${keyword.charAt(0).toUpperCase()}${keyword.slice(1)}`}
                subtitle="The products this story is about, from the Nutriyet pantry."
                ctaLabel="Shop all"
                ctaHref={`/search?q=${encodeURIComponent(keyword)}`}
              />
              <ProductRail products={storyProducts} wishlistedIds={wishlistIds} />
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="keep-reading" className="bg-oat">
          <div className="shop-container py-12 sm:py-14 lg:py-20">
            <div className="mx-auto max-w-5xl">
              <p className="eyebrow">The Journal</p>
              <h2 id="keep-reading" className="mt-2 font-heading text-heading font-medium">
                Keep reading
              </h2>
              <div className="mt-4 divide-y divide-border">
                {related.map((r) => (
                  <StoryRow key={r.slug} post={r} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
