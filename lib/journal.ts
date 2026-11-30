import { slugify } from "@/lib/format";

/** ~220 wpm over the visible text — floor of 1 so short notes still read "1 min". */
export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** True when `excerpt` is just the article's opening paragraph (then a
 *  standfirst would print the same words twice). Compares letters only. */
export function excerptRepeatsOpening(excerpt: string, html: string): boolean {
  const letters = (s: string) =>
    s.toLowerCase().replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/[^a-z]/g, "");
  const first = html.match(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/i)?.[2] ?? "";
  const a = letters(excerpt).slice(0, 80);
  return a.length > 20 && letters(first).startsWith(a);
}

/** URL key for a Journal topic (the post's admin-set tag). */
export function topicSlug(tag: string): string {
  return slugify(tag) || "journal";
}

// Letters and digits only: punctuation, entities (&rsquo;…) and spacing differ
// between how a title is typed and how it was pasted into the body.
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/**
 * Presentation-only clean-up of already-sanitized article HTML (the stored
 * content is never changed):
 *  - a leading paragraph/heading that just repeats the title is dropped — the
 *    page header already shows it;
 *  - each recipe's "Ingredients" / "Method" sub-heading plus the list right
 *    after it is wrapped in a `.recipe-block`, so recipes read as recipes.
 * Runs before `buildToc`, so heading ids are still assigned afterwards.
 */
export function prepareArticleHtml(html: string, title: string): string {
  let out = html.trimStart();
  // The title may lead as its own element or as bare text before the first tag.
  const lead = out.match(/^<(p|h1|h2|h3)(\s[^>]*)?>([\s\S]*?)<\/\1>/i) ?? out.match(/^([^<]+)/);
  const leadText = lead ? (lead[3] ?? lead[1]) : "";
  if (lead && textOf(leadText) === textOf(title)) out = out.slice(lead[0].length).trimStart();

  out = out.replace(
    /<h3(\s[^>]*)?>\s*(Ingredients|Method|Steps|Instructions)\s*:?\s*<\/h3>\s*(<(ul|ol)(\s[^>]*)?>[\s\S]*?<\/\4>)/gi,
    (_m, attrs: string | undefined, label: string, list: string) =>
      `<div class="recipe-block recipe-${/ingredient/i.test(label) ? "ingredients" : "method"}"><h3${attrs ?? ""}>${label}</h3>${list}</div>`,
  );
  return out;
}

/** Pantry words that tie Journal stories to catalogue categories/products. */
const PANTRY_WORDS = ["makhana", "moringa", "sattu", "turmeric", "chilli", "coriander", "spice", "masala", "atta", "flour", "pickle", "achaar"];

/** The first pantry word found in `text` (case-insensitive), or null — used to
 *  link a story to the products it's about, and a product to stories about it. */
export function pantryKeyword(text: string): string | null {
  const t = text.toLowerCase();
  return PANTRY_WORDS.find((w) => t.includes(w)) ?? null;
}
