import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search } from "lucide-react";
import { formatDate } from "@/lib/format";
import { topicSlug } from "@/lib/journal";
import { cn } from "@/lib/utils";
import type { BlogListItem } from "@/lib/queries/blog";

type Story = BlogListItem & { minutes?: number };

/** Topic label — the post's own tag, linking to that topic's listing. */
export function TopicLabel({ tag, onDark = false, link = true }: { tag: string | null; onDark?: boolean; link?: boolean }) {
  const label = tag?.trim() || "Journal";
  const cls = cn(
    "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase",
    onDark ? "bg-haldi text-haldi-foreground" : "bg-haldi-wash text-haldi-text",
  );
  if (!link || !tag?.trim()) return <span className={cls}>{label}</span>;
  return (
    <Link href={`/blog?topic=${topicSlug(label)}`} className={cn(cls, "relative z-10 outline-none hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring")}>
      {label}
    </Link>
  );
}

/** "Team Nutriyet · 8 Oct 2026 · 9 min read" — only the parts the post has. */
export function StoryMeta({ post, className }: { post: Story; className?: string }) {
  const parts = [post.author, formatDate(post.publishedAt), post.minutes ? `${post.minutes} min read` : null].filter(Boolean);
  return <p className={cn("text-[13px] text-muted-foreground", className)}>{parts.join(" · ")}</p>;
}

/**
 * The lead story: a full-width indigo band — big photograph on one side, the
 * headline, standfirst and meta on the other. The whole band is one link
 * (the topic label sits above it on its own layer).
 */
export function FeaturedStory({ post }: { post: Story }) {
  return (
    <article className="group relative isolate overflow-hidden rounded-2xl bg-surface-deep text-surface-deep-foreground lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div className="relative aspect-[4/3] bg-white/5 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[30rem]">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.02]"
          />
        )}
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12 xl:p-14">
        <p className="flex flex-wrap items-center gap-3">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">Featured</span>
          <TopicLabel tag={post.tag} onDark />
        </p>
        <h2 className="mt-5 font-heading text-[1.75rem] leading-[1.12] font-medium tracking-[-0.015em] text-balance sm:text-[2.25rem] lg:text-[2.5rem]">
          <Link href={`/blog/${post.slug}`} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="mt-4 line-clamp-4 text-base leading-relaxed text-surface-deep-foreground/75 sm:text-[17px]">{post.excerpt}</p>
        )}
        <StoryMeta post={post} className="mt-6 text-surface-deep-foreground/60" />
        <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-haldi">
          Read the article
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </div>
    </article>
  );
}

/**
 * A story in a list: photograph beside the text (never another stacked card).
 * Phones get a compact row so a list stays scannable; tablet+ a wider split.
 */
export function StoryRow({ post, headingLevel = "h3" }: { post: Story; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-start gap-4 py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-8 sm:py-8">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-oat sm:aspect-[4/3] sm:rounded-xl">
        {post.coverImage && (
          <Image
            src={post.coverImage}
            alt=""
            fill
            sizes="(min-width: 640px) 36vw, 120px"
            className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="min-w-0">
        <TopicLabel tag={post.tag} />
        <Heading className="mt-2.5 font-heading text-[1.0625rem] leading-snug font-medium text-foreground group-hover:text-primary sm:mt-3 sm:text-[1.5rem] sm:leading-[1.2]">
          <Link href={`/blog/${post.slug}`} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && (
          <p className="mt-2.5 hidden text-[15px] leading-relaxed text-muted-foreground sm:line-clamp-3">{post.excerpt}</p>
        )}
        <StoryMeta post={post} className="mt-2 sm:mt-4" />
      </div>
    </article>
  );
}

/** Topic pills (from the posts' real tags) + a plain GET search — both are
 *  URLs, so filtered views are shareable and work without JavaScript. */
export function JournalNav({
  topics,
  activeTopic,
  query,
}: {
  topics: { slug: string; label: string; count: number }[];
  activeTopic: string | null;
  query: string;
}) {
  const pill = (active: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/40",
    );
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <nav aria-label="Journal topics" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        <ul className="flex gap-2">
          <li>
            <Link href="/blog" aria-current={!activeTopic && !query ? "page" : undefined} className={pill(!activeTopic && !query)}>
              All stories
            </Link>
          </li>
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={`/blog?topic=${t.slug}`} aria-current={activeTopic === t.slug ? "page" : undefined} className={pill(activeTopic === t.slug)}>
                {t.label}
                <span className={cn("text-xs tabular-nums", activeTopic === t.slug ? "opacity-80" : "text-muted-foreground")}>{t.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <form action="/blog" role="search" className="relative w-full lg:max-w-xs">
        <label htmlFor="journal-q" className="sr-only">
          Search the Journal
        </label>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="journal-q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search articles"
          className="h-11 w-full rounded-full border border-input bg-card pr-4 pl-10 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 sm:text-sm"
        />
      </form>
    </div>
  );
}
