"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import {
  ABOUT_ROW_KEY,
  SOCIAL_ROW_KEY,
  aboutContentSchema,
  normalizeSections,
  type AboutContent,
  type AboutDocument,
} from "@/lib/about-content";
import { COLUMN_PLATFORMS, SEO_BLOB_PLATFORMS, socialLinksSchema, type SocialLink } from "@/lib/social-links";
import type { AdminResult } from "@/lib/actions/admin/types";

/** Validate editor content; fills team/founder alt text from names (never blank alt on a real photo). */
function parseAbout(input: unknown): { ok: true; data: AboutContent } | { ok: false; error: string } {
  const parsed = aboutContentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path?.length ? ` (${issue.path.join(" › ")})` : "";
    return { ok: false, error: `${issue?.message ?? "Some content isn't valid."}${where}` };
  }
  const c = parsed.data as AboutContent;
  c.sections = normalizeSections(c.sections);

  const ids = new Set<string>();
  for (const m of c.team.members) {
    if (ids.has(m.id)) return { ok: false, error: "Two team profiles share an id — reload the editor and try again." };
    ids.add(m.id);
    if (m.photo.url && !m.photo.alt.trim()) m.photo.alt = m.name.trim() ? `Portrait of ${m.name.trim()}` : "Team member portrait";
  }
  if (c.founder.photo.url && !c.founder.photo.alt.trim()) {
    c.founder.photo.alt = c.founder.name.trim() ? `Portrait of ${c.founder.name.trim()}` : "Founder portrait";
  }
  const need = [
    [c.hero.image, "the hero image"],
    [c.mithila.image, "the Mithila roots image"],
  ] as const;
  for (const [img, label] of need) {
    if (img.url && !img.alt.trim()) return { ok: false, error: `Add a short description (alt text) for ${label}.` };
  }
  const gids = new Set<string>();
  for (const [i, p] of c.gallery.photos.entries()) {
    if (gids.has(p.id)) return { ok: false, error: "Two photos share an id — reload the editor and try again." };
    gids.add(p.id);
    if (p.url && !p.alt.trim()) return { ok: false, error: `Add a short description (alt text) for behind-the-brand photo ${i + 1}.` };
  }
  c.gallery.photos = c.gallery.photos.filter((p) => p.url);
  return { ok: true, data: c };
}

async function readDoc(): Promise<AboutDocument> {
  const row = await prisma.homeSection.findUnique({ where: { key: ABOUT_ROW_KEY }, select: { content: true } });
  const c = (row?.content ?? {}) as Partial<AboutDocument>;
  return {
    published: c.published ?? null,
    publishedAt: c.publishedAt ?? null,
    draft: c.draft ?? null,
    draftSavedAt: c.draftSavedAt ?? null,
  };
}

async function writeDoc(doc: AboutDocument) {
  const content = doc as unknown as Prisma.InputJsonValue;
  await prisma.homeSection.upsert({
    where: { key: ABOUT_ROW_KEY },
    update: { content },
    // sortOrder/enabled are unused for page rows (the homepage registry ignores unknown keys).
    create: { key: ABOUT_ROW_KEY, sortOrder: 1000, content },
  });
}

/** Save without touching the live page. */
export async function saveAboutDraft(input: unknown): Promise<AdminResult<{ savedAt: string }>> {
  await requirePermission("appearance");
  const parsed = parseAbout(input);
  if (!parsed.ok) return parsed;
  const doc = await readDoc();
  const savedAt = new Date().toISOString();
  await writeDoc({ ...doc, draft: parsed.data, draftSavedAt: savedAt });
  revalidatePath("/admin/about");
  return { ok: true, data: { savedAt } };
}

/** Publish the editor's content to the live /about page (and clear the draft). */
export async function publishAbout(input: unknown): Promise<AdminResult<{ publishedAt: string }>> {
  await requirePermission("appearance");
  const parsed = parseAbout(input);
  if (!parsed.ok) return parsed;
  const publishedAt = new Date().toISOString();
  await writeDoc({ published: parsed.data, publishedAt, draft: null, draftSavedAt: null });
  revalidatePath("/about");
  revalidatePath("/admin/about");
  return { ok: true, data: { publishedAt } };
}

/** Throw away unpublished changes (the live page is untouched). */
export async function discardAboutDraft(): Promise<AdminResult> {
  await requirePermission("appearance");
  const doc = await readDoc();
  await writeDoc({ ...doc, draft: null, draftSavedAt: null });
  revalidatePath("/admin/about");
  return { ok: true };
}

/**
 * Save the site's social links (live immediately — footer + About page). The
 * standard platforms are mirrored into the existing settings fields so SEO
 * structured data and anything else reading them stays in step; a disabled
 * or removed link clears its mirror.
 */
export async function saveSocialLinks(input: unknown): Promise<AdminResult> {
  await requirePermission("appearance");
  const parsed = socialLinksSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the social links." };
  const links = parsed.data as SocialLink[];
  if (new Set(links.map((l) => l.id)).size !== links.length) {
    return { ok: false, error: "Two links share an id — reload the editor and try again." };
  }

  const first = (platform: SocialLink["platform"]) => links.find((l) => l.platform === platform && l.enabled)?.url ?? null;
  const current = await prisma.storeSetting.findUnique({ where: { id: "singleton" }, select: { seo: true } });
  const seo = { ...((current?.seo as Record<string, unknown> | null) ?? {}) };
  for (const [platform, field] of Object.entries(SEO_BLOB_PLATFORMS)) {
    const url = first(platform as SocialLink["platform"]);
    if (url) seo[field] = url;
    else delete seo[field];
  }
  const columns = Object.fromEntries(
    Object.entries(COLUMN_PLATFORMS).map(([platform, column]) => [column, first(platform as SocialLink["platform"])]),
  ) as Record<(typeof COLUMN_PLATFORMS)[keyof typeof COLUMN_PLATFORMS], string | null>;

  const content = { links } as unknown as Prisma.InputJsonValue;
  await prisma.$transaction([
    prisma.homeSection.upsert({
      where: { key: SOCIAL_ROW_KEY },
      update: { content },
      create: { key: SOCIAL_ROW_KEY, sortOrder: 1001, content },
    }),
    prisma.storeSetting.upsert({
      where: { id: "singleton" },
      update: { ...columns, seo: seo as Prisma.InputJsonValue },
      create: { id: "singleton", ...columns, seo: seo as Prisma.InputJsonValue },
    }),
  ]);

  revalidatePath("/", "layout"); // footer + structured data on every page
  revalidatePath("/admin/about");
  revalidatePath("/admin/seo");
  revalidatePath("/admin/appearance");
  return { ok: true };
}
