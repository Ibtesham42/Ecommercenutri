"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, readConsent, type ConsentChoice } from "@/lib/consent";
import { TAGS_READY_EVENT } from "@/lib/tracking";

const LANDING_UTM_KEY = "nut_land_utm";

type W = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & {
    callMethod?: unknown;
    queue?: unknown[];
    loaded?: boolean;
    version?: string;
    push?: unknown;
    disablePushState?: boolean;
  };
  _fbq?: unknown;
};

function addScript(src: string): void {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** GA4 attributes the landing page's UTM to the session; if consent arrives a
 *  page or two later, report the landing campaign rather than lose it. */
function pageLocationWithLandingUtm(): string {
  const href = location.href;
  if (new URLSearchParams(location.search).has("utm_source")) return href;
  try {
    const landing = sessionStorage.getItem(LANDING_UTM_KEY);
    if (!landing) return href;
    const url = new URL(href);
    new URLSearchParams(landing).forEach((v, k) => url.searchParams.set(k, v));
    return url.toString();
  } catch {
    return href;
  }
}

/** Pages whose URL can carry personal data or secrets (email-link tokens, the
 *  customer's email on /unsubscribe). Tags never load or fire there, so those
 *  URLs can't reach Google/Meta as page_location / `dl`. */
const BLOCKED_PATH_PREFIXES = ["/unsubscribe", "/verify-email", "/reset-password", "/forgot-password", "/login", "/register"];
const SECRET_PARAMS = new Set(["e", "email", "t", "token", "code", "otp", "phone", "mobile"]);

function trackingBlockedHere(): boolean {
  if (BLOCKED_PATH_PREFIXES.some((p) => location.pathname.startsWith(p))) return true;
  for (const key of new URLSearchParams(location.search).keys()) {
    if (SECRET_PARAMS.has(key.toLowerCase())) return true;
  }
  return false;
}

function adConsent(c: ConsentChoice) {
  const ads = c.marketing ? "granted" : "denied";
  return {
    analytics_storage: c.analytics ? "granted" : "denied",
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

/**
 * Loads GA4 / GTM / Meta Pixel ONLY after the visitor's explicit consent
 * (lib/consent.ts), never before: no consent cookie = no third-party request.
 * Mounted by the storefront layout only — never on /admin, /account or /jnv.
 * Withdrawing consent stops all further events (Consent Mode update + Pixel
 * revoke; our own emitters also re-check consent on every call).
 */
export function MarketingTags({
  gaId,
  gtmId,
  metaPixelId,
}: {
  gaId: string;
  gtmId: string;
  metaPixelId: string;
}) {
  const pathname = usePathname();
  const loaded = useRef({ google: false, meta: false });
  const firstPath = useRef(true);
  // Path whose PageView was sent at Pixel init (so the navigation effect skips it).
  const metaInitPath = useRef<string | null>(null);

  useEffect(() => {
    // Remember this session's landing campaign (non-personal utm_* only).
    try {
      const params = new URLSearchParams(location.search);
      if (params.has("utm_source")) {
        const keep = new URLSearchParams();
        for (const [k, v] of params) if (k.startsWith("utm_")) keep.set(k, v.slice(0, 100));
        sessionStorage.setItem(LANDING_UTM_KEY, keep.toString());
      }
    } catch {
      /* ignore */
    }

    const w = window as W;

    // `fromEvent`: a consent change (always applied to loaded tags, even on a
    // blocked page); otherwise the initial/navigation check, which only loads.
    const apply = (c: ConsentChoice | null, fromEvent: boolean) => {
      if (!c) return;
      const blocked = trackingBlockedHere();
      let changed = false;

      // ---- Google (GA4 and/or GTM) — analytics purpose ----
      if (c.analytics && (gaId || gtmId) && !loaded.current.google && !blocked) {
        w.dataLayer = w.dataLayer || [];
        w.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          w.dataLayer!.push(arguments);
        };
        w.gtag("consent", "default", adConsent(c));
        w.gtag("js", new Date());
        if (gaId) {
          w.gtag("config", gaId, { page_location: pageLocationWithLandingUtm() });
          addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
        }
        if (gtmId) {
          w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
          addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
        }
        loaded.current.google = true;
        changed = true;
      } else if (fromEvent && loaded.current.google && w.gtag) {
        w.gtag("consent", "update", adConsent(c));
      }

      // ---- Meta Pixel — marketing purpose ----
      if (c.marketing && metaPixelId && !loaded.current.meta && !blocked) {
        if (!w.fbq) {
          const n = function fbq(...args: unknown[]) {
            if (n.callMethod) (n.callMethod as (...a: unknown[]) => void)(...args);
            else n.queue!.push(args);
          } as NonNullable<W["fbq"]>;
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          // We send PageView ourselves (below) so blocked pages can be skipped;
          // stop the Pixel's own history-API PageViews (would double count).
          n.disablePushState = true;
          w.fbq = n;
          if (!w._fbq) w._fbq = n;
          addScript("https://connect.facebook.net/en_US/fbevents.js");
        }
        w.fbq("consent", "grant");
        // No automatic event detection (button clicks / page metadata scraping):
        // only the events we send explicitly.
        w.fbq("set", "autoConfig", false, metaPixelId);
        w.fbq("init", metaPixelId);
        w.fbq("track", "PageView");
        metaInitPath.current = location.pathname;
        loaded.current.meta = true;
        changed = true;
      } else if (fromEvent && loaded.current.meta && w.fbq) {
        w.fbq("consent", c.marketing ? "grant" : "revoke");
      }

      if (changed) window.dispatchEvent(new Event(TAGS_READY_EVENT));
    };

    apply(readConsent(), false);
    const onChange = (e: Event) => apply((e as CustomEvent<ConsentChoice>).detail ?? readConsent(), true);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
    // pathname: a visit that starts on a blocked page loads tags once the
    // shopper navigates on to a normal page.
  }, [gaId, gtmId, metaPixelId, pathname]);

  // Client-side navigations: GA4 enhanced measurement follows history changes
  // itself; the Pixel needs an explicit PageView.
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const w = window as W;
    if (metaInitPath.current === pathname) return; // init already sent this page's PageView
    metaInitPath.current = null;
    if (loaded.current.meta && readConsent()?.marketing && w.fbq && !trackingBlockedHere()) {
      w.fbq("track", "PageView");
    }
  }, [pathname]);

  return null;
}
