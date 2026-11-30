import { prisma } from "@/lib/prisma";
import { cachedQuery, CACHE_TAGS } from "@/lib/cache";
import {
  ABOUT_ROW_KEY,
  SOCIAL_ROW_KEY,
  resolveAboutContent,
  type AboutContent,
  type AboutDocument,
} from "@/lib/about-content";
import { seedSocialLinks, socialLinksSchema, type SocialLink } from "@/lib/social-links";

/*
 * About page CMS + social links live in the existing section-CMS table
 * (`HomeSection`: key / enabled / sortOrder / content JSON) under keys the
 * homepage registry never uses ("page:about", "site:social-links") — no new
 * table or migration. Writes auto-invalidate the "home" cache tag.
 */

function toDocument(content: unknown): AboutDocument {
  const c = (content && typeof content === "object" ? content : {}) as Partial<AboutDocument>;
  return {
    published: c.published ?? null,
    publishedAt: typeof c.publishedAt === "string" ? c.publishedAt : null,
    draft: c.draft ?? null,
    draftSavedAt: typeof c.draftSavedAt === "string" ? c.draftSavedAt : null,
  };
}

const readAboutRow = cachedQuery(
  () => prisma.homeSection.findUnique({ where: { key: ABOUT_ROW_KEY }, select: { content: true } }),
  "about-cms-row",
  [CACHE_TAGS.home],
);

/** What the live /about page renders: the published version, else the defaults. */
export async function getPublishedAbout(): Promise<AboutContent> {
  try {
    const row = await readAboutRow();
    return resolveAboutContent(toDocument(row?.content).published);
  } catch (err) {
    console.error("[about-cms] read failed, using defaults:", err);
    return resolveAboutContent(null);
  }
}

/** Admin + preview: the full document, uncached (always the latest save). */
export async function getAboutDocument(): Promise<AboutDocument & { draftContent: AboutContent; hasUnpublished: boolean }> {
  const row = await prisma.homeSection.findUnique({ where: { key: ABOUT_ROW_KEY }, select: { content: true } });
  const doc = toDocument(row?.content);
  const draftContent = resolveAboutContent(doc.draft ?? doc.published);
  const hasUnpublished =
    doc.draft != null && JSON.stringify(resolveAboutContent(doc.draft)) !== JSON.stringify(resolveAboutContent(doc.published));
  return { ...doc, draftContent, hasUnpublished };
}

/** Saved store columns the list is seeded from (raw — never the code's placeholder handles). */
async function readSocialSources() {
  const [row, settings] = await Promise.all([
    prisma.homeSection.findUnique({ where: { key: SOCIAL_ROW_KEY }, select: { content: true } }),
    prisma.storeSetting.findUnique({
      where: { id: "singleton" },
      select: { instagram: true, facebook: true, youtube: true, twitter: true, whatsapp: true, seo: true },
    }),
  ]);
  return { row, settings };
}

const readSocialSourcesCached = cachedQuery(readSocialSources, "social-links-sources", [CACHE_TAGS.home, CACHE_TAGS.storeSettings]);

function resolveSocial(src: Awaited<ReturnType<typeof readSocialSources>>): { links: SocialLink[]; saved: boolean } {
  const stored = (src.row?.content as { links?: unknown } | null)?.links;
  if (stored !== undefined) {
    const parsed = socialLinksSchema.safeParse(stored);
    if (parsed.success) return { links: parsed.data as SocialLink[], saved: true };
  }
  const seo = (src.settings?.seo ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  return {
    links: seedSocialLinks({
      ...src.settings,
      linkedin: str(seo.linkedin),
      pinterest: str(seo.pinterest),
      telegram: str(seo.telegram),
    }),
    saved: false,
  };
}

/** Enabled links, in the admin's order — what the storefront shows. */
export async function getSocialLinks(): Promise<SocialLink[]> {
  try {
    return resolveSocial(await readSocialSourcesCached()).links.filter((l) => l.enabled);
  } catch (err) {
    console.error("[social-links] read failed:", err);
    return [];
  }
}

/** Admin editor: every link (enabled or not) + whether the list was ever saved. */
export async function getSocialLinksForAdmin() {
  return resolveSocial(await readSocialSources());
}
