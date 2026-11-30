import { z } from "zod";

/**
 * Social links: one ordered list (Admin → About page → Social links) that the
 * footer, the About page and structured data all read. Client-safe catalog —
 * UI, validation and rendering share it. Store platform KEYS, render labels.
 *
 * Nothing here invents a handle: the list starts from what the store already
 * saved (StoreSetting instagram/facebook/youtube/twitter/whatsapp + the SEO
 * blob's linkedin/pinterest/telegram) and only an admin adds to it.
 */
export const SOCIAL_PLATFORMS = {
  instagram: { label: "Instagram", hosts: ["instagram.com"], example: "https://instagram.com/yourhandle" },
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.com", "fb.me"], example: "https://facebook.com/yourpage" },
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be"], example: "https://youtube.com/@yourchannel" },
  whatsapp: { label: "WhatsApp", hosts: ["wa.me", "whatsapp.com"], example: "https://wa.me/91XXXXXXXXXX" },
  linkedin: { label: "LinkedIn", hosts: ["linkedin.com"], example: "https://linkedin.com/company/yourcompany" },
  x: { label: "X (Twitter)", hosts: ["x.com", "twitter.com"], example: "https://x.com/yourhandle" },
  threads: { label: "Threads", hosts: ["threads.net", "threads.com"], example: "https://threads.net/@yourhandle" },
  pinterest: { label: "Pinterest", hosts: ["pinterest.com", "pinterest.co.uk", "pin.it", "in.pinterest.com"], example: "https://pinterest.com/yourprofile" },
  telegram: { label: "Telegram", hosts: ["t.me", "telegram.me"], example: "https://t.me/yourchannel" },
  other: { label: "Other", hosts: [], example: "https://…" },
} as const;

export type SocialPlatform = keyof typeof SOCIAL_PLATFORMS;
export const SOCIAL_PLATFORM_KEYS = Object.keys(SOCIAL_PLATFORMS) as SocialPlatform[];
export const MAX_SOCIAL_LINKS = 12;

export type SocialLink = {
  id: string;
  platform: SocialPlatform;
  /** Shown name; defaults to the platform's label. */
  label: string;
  url: string;
  enabled: boolean;
};

function hostMatches(url: string, hosts: readonly string[]): boolean {
  try {
    const h = new URL(url).hostname.toLowerCase().replace(/^www\.|^m\./, "");
    return hosts.some((d) => h === d || h.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

/** Friendly reason a URL isn't valid for its platform, or null when it is. */
export function socialUrlProblem(platform: SocialPlatform, url: string): string | null {
  const u = url.trim();
  if (!u) return "Add the link, or remove this row.";
  let parsed: URL;
  try {
    parsed = new URL(u);
  } catch {
    return "Enter a full link starting with https://";
  }
  if (parsed.protocol !== "https:") return "Use a secure link starting with https://";
  const p = SOCIAL_PLATFORMS[platform];
  if (p.hosts.length && !hostMatches(u, p.hosts)) {
    return `This doesn't look like a ${p.label} link (e.g. ${p.example}).`;
  }
  return null;
}

const linkSchema = z
  .object({
    id: z.string().trim().min(1).max(40),
    platform: z.enum(SOCIAL_PLATFORM_KEYS as [SocialPlatform, ...SocialPlatform[]]),
    label: z.string().trim().max(40),
    url: z.string().trim().max(300),
    enabled: z.boolean(),
  })
  .superRefine((l, ctx) => {
    const problem = socialUrlProblem(l.platform, l.url);
    if (problem) ctx.addIssue({ code: "custom", path: ["url"], message: `${l.label || SOCIAL_PLATFORMS[l.platform].label}: ${problem}` });
  });

export const socialLinksSchema = z.array(linkSchema).max(MAX_SOCIAL_LINKS, `Up to ${MAX_SOCIAL_LINKS} links.`);

export function socialLabel(l: Pick<SocialLink, "platform" | "label">): string {
  return l.label.trim() || SOCIAL_PLATFORMS[l.platform].label;
}

/** "@nutriyet_in" from an Instagram/Threads/X profile URL; null when it isn't a plain profile link. */
export function profileHandle(url: string): string | null {
  try {
    const seg = new URL(url).pathname.split("/").filter(Boolean)[0];
    if (!seg || /^(p|reel|reels|stories|explore|share)$/i.test(seg)) return null;
    const h = seg.replace(/^@/, "");
    return /^[A-Za-z0-9._]{1,40}$/.test(h) ? `@${h}` : null;
  } catch {
    return null;
  }
}

/** Platforms mirrored into existing StoreSetting columns (SEO, structured data). */
export const COLUMN_PLATFORMS = { instagram: "instagram", facebook: "facebook", youtube: "youtube", x: "twitter" } as const;
/** Platforms mirrored into the SEO blob (`StoreSetting.seo`). */
export const SEO_BLOB_PLATFORMS = { linkedin: "linkedin", pinterest: "pinterest", telegram: "telegram" } as const;

/**
 * The list an unsaved store starts with: exactly the URLs it already saved —
 * never the code's placeholder handles. WhatsApp comes from the support number.
 */
export function seedSocialLinks(saved: {
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  twitter?: string | null;
  whatsapp?: string | null;
  linkedin?: string | null;
  pinterest?: string | null;
  telegram?: string | null;
}): SocialLink[] {
  const wa = saved.whatsapp?.replace(/[^\d]/g, "");
  const rows: [SocialPlatform, string | null | undefined][] = [
    ["instagram", saved.instagram],
    ["facebook", saved.facebook],
    ["youtube", saved.youtube],
    ["whatsapp", wa ? `https://wa.me/${wa}` : null],
    ["linkedin", saved.linkedin],
    ["x", saved.twitter],
    ["pinterest", saved.pinterest],
    ["telegram", saved.telegram],
  ];
  return rows
    .filter((r): r is [SocialPlatform, string] => Boolean(r[1]?.trim()))
    .map(([platform, url]) => ({ id: platform, platform, label: "", url: url.trim(), enabled: socialUrlProblem(platform, url) === null }));
}
