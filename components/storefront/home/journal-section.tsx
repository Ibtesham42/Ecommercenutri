import { SectionHeading } from "@/components/storefront/section-heading";
import { JournalCard } from "@/components/storefront/journal-card";
import { getJournalIndex } from "@/lib/queries/blog";
import { cn } from "@/lib/utils";

/**
 * Latest published Journal (blog) posts as editorial cards: large image, tag,
 * serif title, one-line excerpt. A single post renders as one wide feature
 * instead of a lonely card in a grid; no posts renders nothing.
 */
export async function JournalSection() {
  const posts = (await getJournalIndex()).slice(0, 3);
  if (posts.length === 0) return null;
  const feature = posts.length === 1;

  return (
    <section className="shop-container shop-section" data-plain data-heat="journal">
      <SectionHeading
        eyebrow="Journal"
        title="From our kitchen"
        subtitle="Notes on the foods we make and how to enjoy them."
        ctaLabel="All articles"
        ctaHref="/blog"
      />
      {/* Phones: a swipeable rail (the next article peeks) instead of three
          full-height cards stacked; sm+: three columns (no lone card on a second row). */}
      <div
        className={cn(
          "grid gap-8",
          !feature &&
            "max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-4 max-sm:gap-4 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-4 max-sm:[scrollbar-width:none] sm:grid-cols-3 sm:gap-6 lg:gap-8 max-sm:[&::-webkit-scrollbar]:hidden",
        )}
      >
        {posts.map((post) => (
          <div key={post.slug} className={cn(!feature && "max-sm:w-[80%] max-sm:shrink-0 max-sm:snap-start")}>
            <JournalCard post={post} feature={feature} />
          </div>
        ))}
      </div>
    </section>
  );
}
