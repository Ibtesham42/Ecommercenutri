/**
 * Visitor consent for third-party measurement (GA4 / GTM / Meta Pixel).
 *
 * Client-safe, dependency-free. The choice lives in one first-party cookie so the
 * server could read it too. Two independent purposes:
 *  - `analytics` — Google Analytics 4 / Google Tag Manager.
 *  - `marketing` — Meta Pixel (ad measurement + audiences).
 * No choice recorded = nothing third-party loads (explicit opt-in). First-party,
 * PII-free operational analytics (`/api/track`) is not governed by this cookie.
 */

export const CONSENT_COOKIE = "nut_consent";
/** Bump to re-ask everyone (e.g. when a new third-party purpose is added). */
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_DAYS = 180;
/** Window event fired whenever the choice changes in this tab. */
export const CONSENT_EVENT = "nut:consent";
/** Window event that asks the banner to reopen (footer "Cookie preferences"). */
export const CONSENT_OPEN_EVENT = "nut:consent-open";

export type ConsentChoice = { analytics: boolean; marketing: boolean };

export const CONSENT_NONE: ConsentChoice = { analytics: false, marketing: false };

/** `v1.a1.m0` — compact, versioned, no JSON in a cookie. */
export function serializeConsent(c: ConsentChoice): string {
  return `v${CONSENT_VERSION}.a${c.analytics ? 1 : 0}.m${c.marketing ? 1 : 0}`;
}

/** Parse a stored value; `null` = no valid choice for the current version. */
export function parseConsent(raw: string | null | undefined): ConsentChoice | null {
  if (!raw) return null;
  const m = /^v(\d+)\.a([01])\.m([01])$/.exec(raw.trim());
  if (!m || Number(m[1]) !== CONSENT_VERSION) return null;
  return { analytics: m[2] === "1", marketing: m[3] === "1" };
}

/** Read the choice from a `document.cookie`-style string. */
export function consentFromCookieString(cookie: string): ConsentChoice | null {
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=([^;]+)`));
  return parseConsent(match ? decodeURIComponent(match[1]) : null);
}

/** Browser only: the current choice, or null when the visitor hasn't chosen. */
export function readConsent(): ConsentChoice | null {
  if (typeof document === "undefined") return null;
  try {
    return consentFromCookieString(document.cookie);
  } catch {
    return null;
  }
}

/** Browser only: persist a choice and notify listeners in this tab. */
export function writeConsent(c: ConsentChoice): void {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${CONSENT_COOKIE}=${encodeURIComponent(serializeConsent(c))}; Path=/; ` +
    `Max-Age=${CONSENT_MAX_AGE_DAYS * 86_400}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: c }));
}

/** Ask the consent banner to reopen (used by the footer link). */
export function openConsentPreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
