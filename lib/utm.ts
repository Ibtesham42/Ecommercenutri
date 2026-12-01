/**
 * UTM campaign attribution — pure + edge-safe (used by middleware and the client).
 *
 * Only the five standard `utm_*` parameters are kept: they describe the campaign,
 * not the person. Ad click ids (gclid/fbclid) are deliberately NOT stored here —
 * GA4 and the Meta Pixel read them from the landing URL themselves, and only once
 * the visitor has consented.
 *
 * Model: last non-empty campaign touch wins, kept for 30 days in a first-party
 * cookie, so a visitor who lands from Instagram and buys two days later is still
 * attributed to that post.
 */

export const UTM_COOKIE = "nut_utm";
export const UTM_MAX_AGE_SECONDS = 30 * 86_400;
const FIELD_MAX = 60;

export type Utm = {
  source: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
};

const KEYS = ["source", "medium", "campaign", "content", "term"] as const;

/** Lowercase, trim, keep [a-z0-9 ._-+], cap length. Empty → undefined. */
function clean(v: string | null | undefined): string | undefined {
  if (!v) return undefined;
  const out = v
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ._+-]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, FIELD_MAX)
    .trim();
  return out || undefined;
}

/** UTM from URL search params; null unless `utm_source` is present. */
export function utmFromSearchParams(params: URLSearchParams): Utm | null {
  const source = clean(params.get("utm_source"));
  if (!source) return null;
  const utm: Utm = { source };
  for (const k of KEYS) {
    if (k === "source") continue;
    const v = clean(params.get(`utm_${k}`));
    if (v) utm[k] = v;
  }
  return utm;
}

/** Cookie value: `source|medium|campaign|content|term` (pipes are stripped by `clean`). */
export function serializeUtm(u: Utm): string {
  return KEYS.map((k) => (u[k] ?? "").replace(/\|/g, "")).join("|");
}

export function parseUtm(raw: string | null | undefined): Utm | null {
  if (!raw) return null;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const parts = decoded.split("|");
  if (parts.length !== KEYS.length) return null;
  const source = clean(parts[0]);
  if (!source) return null;
  const utm: Utm = { source };
  KEYS.forEach((k, i) => {
    if (k === "source") return;
    const v = clean(parts[i]);
    if (v) utm[k] = v;
  });
  return utm;
}

/** Read the stored campaign from a `document.cookie`-style string. */
export function utmFromCookieString(cookie: string): Utm | null {
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${UTM_COOKIE}=([^;]+)`));
  return parseUtm(m ? m[1] : null);
}

/** Compact label stored on first-party events: `utm:source/medium/campaign`. */
export function utmLabel(u: Utm): string {
  return `utm:${[u.source, u.medium ?? "-", u.campaign ?? "-"].join("/")}`.slice(0, 120);
}

/** `utm:instagram/social/diwali` → `instagram` (the source part), else null. */
export function utmSourceFromLabel(label: string | null | undefined): string | null {
  if (!label || !label.startsWith("utm:")) return null;
  const source = label.slice(4).split("/")[0];
  return source && source !== "-" ? source : null;
}
