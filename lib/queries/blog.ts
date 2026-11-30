import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readingMinutes } from "@/lib/journal";

const listSelect = {
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  author: true,
  tag: true,
  publishedAt: true,
} satisfies Prisma.BlogPostSelect;

export type BlogListItem = Prisma.BlogPostGetPayload<{ select: typeof listSelect }>;
export type BlogPostFull = Prisma.BlogPostGetPayload<true>;

/** Published and due. A function, not a constant: a module-level `new Date()`
 *  froze "now" at server start, hiding posts scheduled after it until a restart. */
const published = (): Prisma.BlogPostWhereInput => ({
  isPublished: true,
  publishedAt: { lte: new Date() },
});

/** Published blog posts, newest first. Empty array on DB trouble. */
export async function getBlogPosts(): Promise<BlogListItem[]> {
  try {
    return await prisma.blogPost.findMany({
      where: published(),
      select: listSelect,
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    return [];
  }
}

/** A single published post by slug (null if missing/unpublished). */
export async function getBlogPost(slug: string): Promise<BlogPostFull | null> {
  try {
    const post = await prisma.blogPost.findUnique({ where: { slug } });
    if (!post || !post.isPublished || post.publishedAt > new Date()) return null;
    return post;
  } catch {
    return null;
  }
}

/** All posts (published + drafts) for the admin list, newest first. */
export async function getAdminBlogPosts() {
  return prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" }, take: 500 });
}

/** Posts to suggest after an article: the same topic first, then the most
 *  recent others. */
export async function getRelatedPosts(excludeSlug: string, take = 3, tag?: string | null): Promise<BlogListItem[]> {
  try {
    const others = await prisma.blogPost.findMany({
      where: { ...published(), slug: { not: excludeSlug } },
      select: listSelect,
      orderBy: { publishedAt: "desc" },
      take: 24,
    });
    const key = tag?.trim().toLowerCase();
    const same = key ? others.filter((p) => p.tag?.trim().toLowerCase() === key) : [];
    return [...same, ...others.filter((p) => !same.includes(p))].slice(0, take);
  } catch {
    return [];
  }
}

/** `text`: the article's plain text, lower-cased — for server-side search only. */
export type JournalEntry = BlogListItem & { minutes: number; text: string };

/** Every published post with its reading time, newest first — the Journal
 *  index (the article body is read only to count words, then dropped). */
export async function getJournalIndex(): Promise<JournalEntry[]> {
  try {
    const rows = await prisma.blogPost.findMany({
      where: published(),
      select: { ...listSelect, content: true },
      orderBy: { publishedAt: "desc" },
    });
    return rows.map(({ content, ...p }) => ({
      ...p,
      minutes: readingMinutes(content),
      text: content.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").toLowerCase(),
    }));
  } catch {
    return [];
  }
}

/** The published posts either side of `publishedAt` (older = previous). */
export async function getAdjacentPosts(slug: string, publishedAt: Date) {
  try {
    const [previous, next] = await Promise.all([
      prisma.blogPost.findFirst({
        where: { ...published(), slug: { not: slug }, publishedAt: { lt: publishedAt } },
        select: listSelect,
        orderBy: { publishedAt: "desc" },
      }),
      prisma.blogPost.findFirst({
        where: { ...published(), slug: { not: slug }, publishedAt: { gt: publishedAt, lte: new Date() } },
        select: listSelect,
        orderBy: { publishedAt: "asc" },
      }),
    ]);
    return { previous, next };
  } catch {
    return { previous: null, next: null };
  }
}
