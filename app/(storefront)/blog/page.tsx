import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { buildMetadata, blogListSchema, breadcrumbSchema, jsonLd } from "@/lib/seo";
import { getJournalIndex } from "@/lib/queries/blog";
import { topicSlug } from "@/lib/journal";
import { EmptyState } from "@/components/storefront/empty-state";
import { PageBreadcrumb } from "@/components/storefront/page-breadcrumb";
import { MithilaFish } from "@/components/storefront/mithila-fish";
import { MithilaBorder } from "@/components/storefront/about/mithila-border";
import { FeaturedStory, JournalNav, StoryRow } from "@/components/storefront/journal/journal-parts";

export const metadata: Metadata = buildMetadata({
  title: "Journal",
  description:
    "The Nutriyet Journal — makhana and its Mithila roots, simple recipes, and notes on the ingredients in our pantry.",
  path: "/blog",
});

// DB-driven (CMS-managed) — render per request so new posts appear without a rebuild.
export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const posts = await getJournalIndex();

  // Topics are the posts' own tags — never invented categories.
  const topicMap = new Map<string, { slug: string; label: string; count: number }>();
  for (const p of posts) {
    const label = p.tag?.trim();
    if (!label) continue;
    const slug = topicSlug(label);
    const t = topicMap.get(slug) ?? { slug, label, count: 0 };
    t.count++;
    topicMap.set(slug, t);
  }
  const topics = [...topicMap.values()];

  const activeTopic = typeof sp.topic === "string" && topicMap.has(sp.topic) ? sp.topic : null;
  const query = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const q = query.toLowerCase();
  const filtering = Boolean(activeTopic || q);
  const results = posts.filter(
    (p) =>
      (!activeTopic || (p.tag && topicSlug(p.tag) === activeTopic)) &&
      (!q || `${p.title} ${p.excerpt ?? ""} ${p.tag ?? ""} ${p.text}`.toLowerCase().includes(q)),
  );
  const [featured, ...rest] = posts;

  return (
    <>
      {posts.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(
            blogListSchema(
              posts.map((p) => ({
                slug: p.slug,
                title: p.title,
                excerpt: p.excerpt,
                image: p.coverImage,
                datePublished: p.publishedAt.toISOString(),
                author: p.author,
              })),
            ),
          )}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/blog" },
          ]),
        )}
      />

      {/* Masthead — a magazine nameplate, not a page title. */}
      <header className="bg-oat">
        <div className="shop-container pt-5 pb-8 sm:pt-7 sm:pb-10 lg:pb-12">
          <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Journal" }]} />
          <div className="mt-8 text-center sm:mt-10">
            <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.22em] text-haldi-text uppercase">
              <MithilaFish className="text-gold" />
              From the Mithila kitchen
              <MithilaFish className="-scale-x-100 text-gold" />
            </p>
            <h1 className="mt-4 font-heading text-[2.75rem] leading-none font-semibold tracking-[-0.03em] text-foreground sm:text-[4rem] lg:text-[5rem]">
              The Nutriyet Journal
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
              Notes on the foods we make and how to enjoy them — makhana and its roots in Mithila, everyday
              recipes, and the ingredients in our pantry.
            </p>
          </div>
        </div>
        <MithilaBorder id="journal-border" className="text-gold/60" />
      </header>

      <div className="shop-container pt-6 pb-16 sm:pt-8 lg:pb-24">
        {posts.length > 0 && <JournalNav topics={topics} activeTopic={activeTopic} query={query} />}

        {posts.length === 0 ? (
          <EmptyState
            className="mt-10"
            icon={Newspaper}
            title="No articles yet"
            description="The first stories from our kitchen are on their way."
            action={{ label: "Shop the pantry", href: "/products" }}
          />
        ) : filtering ? (
          <section aria-labelledby="journal-results" className="mt-8 sm:mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
              <h2 id="journal-results" className="font-heading text-subheading font-medium">
                {activeTopic ? topicMap.get(activeTopic)!.label : "Search results"}
                {query && <span className="text-muted-foreground"> · “{query}”</span>}
              </h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {results.length} {results.length === 1 ? "article" : "articles"} ·{" "}
                <Link href="/blog" className="font-medium text-primary underline-offset-4 hover:underline">
                  Clear
                </Link>
              </p>
            </div>
            {results.length > 0 ? (
              <div className="divide-y divide-border">
                {results.map((p) => (
                  <StoryRow key={p.slug} post={p} headingLevel="h3" />
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-8"
                icon={Newspaper}
                title="No articles match"
                description="Try another word, or browse every story."
                action={{ label: "All stories", href: "/blog" }}
              />
            )}
          </section>
        ) : (
          <>
            <div className="mt-8 sm:mt-10">
              <FeaturedStory post={featured} />
            </div>
            {rest.length > 0 && (
              <section aria-labelledby="journal-latest" className="mt-12 lg:mt-16">
                <div className="flex items-center gap-4">
                  <h2 id="journal-latest" className="font-heading text-heading font-medium">
                    More from the Journal
                  </h2>
                  <span aria-hidden className="h-px flex-1 bg-border" />
                </div>
                <div className="mt-2 divide-y divide-border">
                  {rest.map((p) => (
                    <StoryRow key={p.slug} post={p} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

    </>
  );
}
