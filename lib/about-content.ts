import { z } from "zod";

/**
 * About page CMS — client-safe single source of truth (admin editor, server
 * validation and the storefront page all read this module).
 *
 * Defaults are the brand's own approved wording (Workflow/BRAND STORY + the
 * page copy it replaced). Sections that need facts only the owner can supply —
 * mission & vision, founder message, team profiles, behind-the-scenes photos —
 * start EMPTY and stay off the live page until filled in: nothing about real
 * people is invented, and placeholders are only ever shown in admin/preview.
 */

export const ABOUT_SECTIONS = {
  story: { label: "Why we exist", hint: "Our story and why we started." },
  mithila: { label: "Our Mithila roots", hint: "The Mithila / Bihar connection and the makhana journey." },
  founder: { label: "Founder message", hint: "Hidden until a message is written." },
  team: { label: "Meet the team", hint: "Hidden until at least one profile has a name." },
  mission: { label: "Mission & vision", hint: "Hidden until either is written." },
  philosophy: { label: "Our philosophy", hint: "Food philosophy, promise and what we do / don't do." },
  quality: { label: "Quality & selection", hint: "How products are selected, processed and checked." },
  gallery: { label: "Behind the brand", hint: "Real product and team photographs. Hidden until a photo is added." },
  social: { label: "Follow our journey", hint: "Instagram and social links. Hidden until a link is enabled." },
  pantry: { label: "Shop by category", hint: "Live categories from the catalogue." },
  products: { label: "Makhana products", hint: "Live makhana products from the catalogue." },
  cta: { label: "Closing call to action", hint: "The final Shop our collection block." },
} as const;

export type AboutSectionKey = keyof typeof ABOUT_SECTIONS;
export const ABOUT_SECTION_KEYS = Object.keys(ABOUT_SECTIONS) as AboutSectionKey[];

export const MAX_TEAM = 12;
export const MAX_GALLERY = 12;

export type AboutImage = { url: string; alt: string };
export type TeamMember = { id: string; name: string; role: string; bio: string; photo: AboutImage; visible: boolean };
export type GalleryPhoto = { id: string; url: string; alt: string; caption: string };
export type QualityStep = { title: string; desc: string };

export type AboutContent = {
  sections: { key: AboutSectionKey; enabled: boolean }[];
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    intro: string;
    /** Empty = the brand's own product photography (automatic). */
    image: AboutImage;
    primaryLabel: string;
    /** Empty = the makhana category. */
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
  story: { eyebrow: string; title: string; body: string; whyTitle: string; whyBody: string };
  mithila: { eyebrow: string; title: string; body: string; image: AboutImage; showJourney: boolean };
  founder: { eyebrow: string; title: string; message: string; name: string; role: string; photo: AboutImage };
  team: { eyebrow: string; title: string; intro: string; members: TeamMember[] };
  mission: { eyebrow: string; title: string; mission: string; vision: string; valuesTitle: string; values: QualityStep[] };
  philosophy: { eyebrow: string; quote: string; body: string; promise: string[]; dont: string[]; do: string[] };
  quality: { eyebrow: string; title: string; body: string; note: string; steps: QualityStep[] };
  gallery: { eyebrow: string; title: string; intro: string; photos: GalleryPhoto[] };
  social: { eyebrow: string; title: string; intro: string };
  pantry: { eyebrow: string; title: string; subtitle: string };
  products: { eyebrow: string; title: string; subtitle: string };
  cta: { title: string; accent: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string };
};

const NO_IMAGE: AboutImage = { url: "", alt: "" };

export function placeholderMember(n: number): TeamMember {
  return { id: `member-${n}`, name: "", role: "", bio: "", photo: { ...NO_IMAGE }, visible: true };
}

/** Default order follows the brand-story arc; pantry + products start off (the closing CTA already sends shoppers to the shop). */
const DEFAULT_ORDER: { key: AboutSectionKey; enabled: boolean }[] = [
  { key: "story", enabled: true },
  { key: "mithila", enabled: true },
  { key: "founder", enabled: true },
  { key: "team", enabled: true },
  { key: "mission", enabled: true },
  { key: "philosophy", enabled: true },
  { key: "quality", enabled: true },
  { key: "gallery", enabled: true },
  { key: "social", enabled: true },
  { key: "pantry", enabled: false },
  { key: "products", enabled: true },
  { key: "cta", enabled: true },
];

export const DEFAULT_ABOUT: AboutContent = {
  sections: DEFAULT_ORDER,
  hero: {
    eyebrow: "Our story",
    title: "Born from the flavours of Mithila.",
    titleAccent: "Built for the world.",
    intro:
      "India has never needed an introduction to good food. Our kitchens, farms, local markets and family recipes carry generations of knowledge about ingredients and flavour. Nutriyet was born from a simple belief: these foods deserve to be discovered, enjoyed and trusted far beyond where they come from.",
    image: { ...NO_IMAGE },
    primaryLabel: "Shop makhana",
    primaryHref: "",
    secondaryLabel: "Our Mithila roots",
    secondaryHref: "#roots",
  },
  story: {
    eyebrow: "Why Nutriyet exists",
    title: "Not just food. Food with a story.",
    body:
      "At Nutriyet, we believe everyday food should be simple, authentic and full of character. We bring together the richness of Indian food traditions and the care of modern food processing to create products you can enjoy with confidence.\n\nWe focus on products that feel familiar yet dependable — makhana, desi spices, sattu, moringa and everyday staples — bringing regional food traditions together with the convenience of shopping online.",
    whyTitle: "Why we started",
    whyBody:
      "Nutriyet was born from the belief that authentic Indian foods deserve to be discovered, enjoyed and trusted far beyond their place of origin.\n\nAs a brand of Brand Mithila Ventures Private Limited, we celebrate India's food traditions, with roots in Bihar and Mithila, while creating a modern food experience for customers across India — and, in time, the world.",
  },
  mithila: {
    eyebrow: "Our Mithila roots",
    title: "The crunch that comes from Bihar.",
    body:
      "Makhana — fox nuts, or phool makhana — has been grown in the Mithila region for generations. It is one of the most familiar foods of north Bihar: simple, light, and endlessly adaptable.\n\nWe bring that heritage to your everyday kitchen, alongside desi spices and staples chosen with the same care.",
    image: { ...NO_IMAGE },
    showJourney: true,
  },
  founder: { eyebrow: "A note from our founder", title: "Why this matters to us", message: "", name: "", role: "", photo: { ...NO_IMAGE } },
  // Names, designations, descriptions and photographs supplied by the owner
  // (2026-11-30); editable in Admin → About page → Team.
  team: {
    eyebrow: "The people behind Nutriyet",
    title: "Meet the team",
    intro: "",
    members: [
      {
        id: "khalid-reza",
        name: "Khalid Reza",
        role: "Chief Executive Officer (CEO)",
        bio: "Leads the business and its people, bringing together strategy, operations and customer experience to build Nutriyet into a trusted Indian food brand.",
        photo: { url: "/team/khalid-reza.jpg", alt: "Portrait of Khalid Reza, CEO of Nutriyet" },
        visible: true,
      },
      {
        id: "ibtesham-akhtar",
        name: "Ibtesham Akhtar",
        role: "Chief Technology Officer (CTO)",
        bio: "Leads technology and digital innovation at Nutriyet, building the platforms and intelligent tools that make shopping simpler and help the business grow.",
        photo: { url: "/team/ibtesham-akhtar.jpg", alt: "Portrait of Ibtesham Akhtar, CTO of Nutriyet" },
        visible: true,
      },
      {
        id: "iftekhar-alam",
        name: "Iftekhar Alam",
        role: "Founder & Chief Strategy Officer (CSO)",
        bio: "Founded Nutriyet with a vision to bring authentic Indian food traditions to more homes. Guides the brand's long-term vision, strategic direction and growth.",
        photo: { url: "/team/iftekhar-alam.jpg", alt: "Portrait of Iftekhar Alam, Founder and CSO of Nutriyet" },
        visible: true,
      },
    ],
  },
  // Mission and vision written from the brand's own documents (Workflow/: master brand
  // statement, roots section, core brand architecture) — no new claims.
  mission: {
    eyebrow: "What we're working towards",
    title: "Our mission & vision",
    mission:
      "To bring the authentic foods of Bihar and Mithila — makhana, desi spices, sattu, moringa and traditional pickles — to everyday kitchens across India, through carefully selected ingredients, thoughtful processing, honest information, careful packaging, reliable delivery and dedicated customer care.",
    vision:
      "A modern Indian food brand, rooted in tradition and made for today — where the food heritage of Bihar and Mithila is discovered, enjoyed and trusted far beyond its place of origin, across India and, in time, the world.",
    valuesTitle: "What guides us",
    values: [
      { title: "Authenticity", desc: "Indian food traditions and genuine flavours." },
      { title: "Ingredient integrity", desc: "Careful ingredient selection and transparency." },
      { title: "Responsible processing", desc: "Thoughtful processing appropriate to each product." },
      { title: "Freshness", desc: "Careful handling, packaging and storage." },
      { title: "Trust", desc: "Food safety, clear information and responsible claims." },
      { title: "Convenience", desc: "Modern online shopping and reliable delivery." },
      { title: "Customer care", desc: "Responsive support before and after purchase." },
      { title: "Roots to the world", desc: "Bihar and Mithila heritage with a global ambition." },
    ],
  },
  philosophy: {
    eyebrow: "Our philosophy",
    quote: "“Would we be happy serving this to our own family?”",
    body:
      "Every Nutriyet product begins with that one question. We bring together the richness of Indian food traditions and the care of modern food processing — and we don't believe in making food unnecessarily complicated.",
    promise: ["Good ingredients", "Honest processing", "Authentic flavours", "Thoughtful packaging", "Reliable delivery"],
    dont: [
      "Hide ingredients behind confusing language.",
      "Make exaggerated health promises.",
      "Make blanket claims when products have different formulations.",
      "Make food more complicated than it needs to be.",
    ],
    do: [
      "Good ingredients, selected for each product.",
      "Processing that respects what each food needs.",
      "Clear information on every pack.",
      "Thoughtful packaging that protects the product.",
      "Customer care before, during and after an order.",
    ],
  },
  quality: {
    eyebrow: "Our commitment",
    title: "Good food begins with trust.",
    body:
      "Quality begins with the ingredients we select and continues through processing, packaging, storage, fulfilment and customer support.",
    note:
      "On preservatives: we don't make one blanket claim across the range. Where a product qualifies for “no added preservatives”, we say so on that product — always check its own ingredient list and pack.",
    steps: [
      { title: "Ingredient selection", desc: "Ingredients chosen to suit each individual product." },
      { title: "Responsible processing", desc: "Different foods need different handling — each gets its own approach." },
      { title: "Quality checks", desc: "Depending on the product: appearance, aroma, texture, taste, packaging integrity and batch details." },
      { title: "Hygienic packaging", desc: "Packs chosen to help protect the food through storage and delivery." },
      { title: "Batch & date information", desc: "The applicable details are printed on the pack." },
      { title: "Storage & delivery", desc: "Careful handling through fulfilment — and real people to help once it arrives." },
      { title: "Small-batch approach", desc: "Where appropriate, smaller batches help us keep closer attention to quality and consistency." },
      { title: "Honest labelling", desc: "The information on the pack should help you make an informed choice." },
    ],
  },
  gallery: { eyebrow: "Behind the brand", title: "From our kitchen to yours", intro: "", photos: [] },
  social: {
    eyebrow: "Follow our journey",
    title: "Recipes, launches and the story behind every pack.",
    intro: "Follow along for recipes, new products and a look behind the scenes.",
  },
  pantry: {
    eyebrow: "The Nutriyet pantry",
    title: "Familiar foods, dependable every day.",
    subtitle: "Makhana, desi spices, moringa and everyday staples — each prepared the way it needs.",
  },
  products: {
    eyebrow: "Explore Nutriyet",
    title: "Start with makhana.",
    subtitle: "Plain phool makhana for your kitchen, or roasted and seasoned, ready to snack.",
  },
  cta: {
    title: "Rooted in tradition.",
    accent: "Made for today.",
    primaryLabel: "Shop our collection",
    primaryHref: "/products",
    secondaryLabel: "Read the journal",
    secondaryHref: "/blog",
  },
};

// --------------------------------------------------------------- validation --

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
/** "" | https URL (uploads land on Cloudinary; a pasted https URL also works) | a site image path ("/team/…"). */
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^https:\/\/[^\s]+$/i.test(v) || /^\/(?!\/)[\w\-./]+\.(jpe?g|png|webp|avif)$/i.test(v),
    "Images must be an https:// link or an upload.",
  );
/** "" | internal path ("/…", "#…") | https URL. */
export function linkProblem(v: string): string | null {
  const s = v.trim();
  if (!s) return null;
  if (s.startsWith("#")) return /^#[A-Za-z][\w-]*$/.test(s) ? null : "Use a section anchor like #roots.";
  if (s.startsWith("/")) return s.startsWith("//") || /\s/.test(s) ? "Use a site path like /products." : null;
  try {
    return new URL(s).protocol === "https:" ? null : "Use a site path like /products or an https:// link.";
  } catch {
    return "Use a site path like /products or an https:// link.";
  }
}
const href = z
  .string()
  .trim()
  .max(300)
  .superRefine((v, ctx) => {
    const problem = linkProblem(v);
    if (problem) ctx.addIssue({ code: "custom", message: problem });
  });
const image = z.object({ url: imageUrl, alt: text(160) });
const list = (max: number, each: number) => z.array(text(each)).max(max);

export const aboutContentSchema = z.object({
  sections: z
    .array(z.object({ key: z.enum(ABOUT_SECTION_KEYS as [AboutSectionKey, ...AboutSectionKey[]]), enabled: z.boolean() }))
    .max(ABOUT_SECTION_KEYS.length),
  hero: z.object({
    eyebrow: text(60),
    title: text(120).min(1, "The page heading can't be empty."),
    titleAccent: text(120),
    intro: text(900),
    image,
    primaryLabel: text(40),
    primaryHref: href,
    secondaryLabel: text(40),
    secondaryHref: href,
  }),
  story: z.object({ eyebrow: text(60), title: text(140), body: text(3000), whyTitle: text(100), whyBody: text(2000) }),
  mithila: z.object({ eyebrow: text(60), title: text(140), body: text(3000), image, showJourney: z.boolean() }),
  founder: z.object({ eyebrow: text(80), title: text(140), message: text(3000), name: text(80), role: text(80), photo: image }),
  team: z.object({
    eyebrow: text(80),
    title: text(120),
    intro: text(600),
    members: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(40),
          name: text(80),
          role: text(80),
          bio: text(600),
          photo: image,
          visible: z.boolean(),
        }),
      )
      .max(MAX_TEAM, `Up to ${MAX_TEAM} team members.`),
  }),
  mission: z.object({
    eyebrow: text(80),
    title: text(120),
    mission: text(1200),
    vision: text(1200),
    valuesTitle: text(80).default(""),
    values: z.array(z.object({ title: text(60), desc: text(240) })).max(8).default([]),
  }),
  philosophy: z.object({
    eyebrow: text(60),
    quote: text(240),
    body: text(1500),
    promise: list(8, 40),
    dont: list(8, 160),
    do: list(8, 160),
  }),
  quality: z.object({
    eyebrow: text(60),
    title: text(140),
    body: text(1500),
    note: text(800),
    steps: z.array(z.object({ title: text(60), desc: text(240) })).max(8),
  }),
  gallery: z.object({
    eyebrow: text(60),
    title: text(140),
    intro: text(600),
    photos: z
      .array(z.object({ id: z.string().trim().min(1).max(40), url: imageUrl, alt: text(160), caption: text(160) }))
      .max(MAX_GALLERY, `Up to ${MAX_GALLERY} photos.`),
  }),
  social: z.object({ eyebrow: text(60), title: text(140), intro: text(400) }),
  pantry: z.object({ eyebrow: text(60), title: text(140), subtitle: text(300) }),
  products: z.object({ eyebrow: text(60), title: text(140), subtitle: text(300) }),
  cta: z.object({
    title: text(120),
    accent: text(120),
    primaryLabel: text(40),
    primaryHref: href,
    secondaryLabel: text(40),
    secondaryHref: href,
  }),
}) satisfies z.ZodType<AboutContent>;

/** Every section key exactly once, saved order first, new keys appended. */
export function normalizeSections(saved: { key: string; enabled: boolean }[] | undefined): AboutContent["sections"] {
  const out: AboutContent["sections"] = [];
  const seen = new Set<string>();
  for (const s of saved ?? []) {
    if ((ABOUT_SECTION_KEYS as string[]).includes(s.key) && !seen.has(s.key)) {
      seen.add(s.key);
      out.push({ key: s.key as AboutSectionKey, enabled: Boolean(s.enabled) });
    }
  }
  for (const d of DEFAULT_ORDER) if (!seen.has(d.key)) out.push({ ...d });
  return out;
}

/**
 * Stored JSON → full content, section by section: a section that fails
 * validation (e.g. an older shape) falls back to its default instead of
 * breaking the page.
 */
export function resolveAboutContent(raw: unknown): AboutContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const shape = aboutContentSchema.shape;
  const out = { ...DEFAULT_ABOUT } as Record<string, unknown>;
  for (const key of Object.keys(shape) as (keyof AboutContent)[]) {
    if (key === "sections") continue;
    const parsed = shape[key].safeParse(r[key]);
    if (parsed.success) out[key] = parsed.data;
  }
  out.sections = normalizeSections(Array.isArray(r.sections) ? (r.sections as { key: string; enabled: boolean }[]) : undefined);
  return out as AboutContent;
}

// ------------------------------------------------------------ readiness ----

export const memberReady = (m: TeamMember) => m.visible && m.name.trim().length > 0;

/**
 * Why an enabled section won't show on the live page yet (null = it shows).
 * `socialCount` = enabled social links; catalogue sections depend on live data
 * and are checked by the page itself.
 */
export function sectionBlocker(c: AboutContent, key: AboutSectionKey, socialCount: number): string | null {
  switch (key) {
    case "founder":
      return c.founder.message.trim() ? null : "Add the founder message to show this section.";
    case "team":
      return c.team.members.some(memberReady) ? null : "Add a name to at least one visible profile.";
    case "mission":
      return c.mission.mission.trim() || c.mission.vision.trim() ? null : "Write the mission or vision to show this section.";
    case "gallery":
      return c.gallery.photos.some((p) => p.url) ? null : "Add at least one photo to show this section.";
    case "social":
      return socialCount > 0 ? null : "Enable at least one social link to show this section.";
    default:
      return null;
  }
}

/** Plain text → paragraphs (blank lines separate them). No HTML is stored or rendered. */
export function paragraphs(s: string): string[] {
  return s
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// ----------------------------------------------------- stored document -----

/** The CMS row (existing HomeSection table, key below) — draft + published, ISO dates (cache-safe). */
export const ABOUT_ROW_KEY = "page:about";
export const SOCIAL_ROW_KEY = "site:social-links";

export type AboutDocument = {
  published: unknown | null;
  publishedAt: string | null;
  draft: unknown | null;
  draftSavedAt: string | null;
};
