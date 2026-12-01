"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { CONSENT_OPEN_EVENT, openConsentPreferences, readConsent } from "@/lib/consent";

// The banner is a lazy chunk: returning visitors who already chose never load it.
const ConsentBanner = dynamic(
  () => import("@/components/storefront/consent-banner").then((m) => m.ConsentBanner),
  { ssr: false },
);

/**
 * Shows the cookie choice when a third-party tag is configured and the visitor
 * hasn't chosen yet, or when they reopen it (footer "Cookie preferences").
 * Renders nothing when no tag is configured (keyless parity).
 */
export function ConsentGate({
  analyticsAvailable,
  marketingAvailable,
}: {
  analyticsAvailable: boolean;
  marketingAvailable: boolean;
}) {
  const [open, setOpen] = useState(false);
  const available = analyticsAvailable || marketingAvailable;

  useEffect(() => {
    if (!available) return;
    if (!readConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, [available]);

  if (!available || !open) return null;
  return (
    <ConsentBanner
      analyticsAvailable={analyticsAvailable}
      marketingAvailable={marketingAvailable}
      onDone={() => setOpen(false)}
    />
  );
}

/** Footer link that reopens the cookie choice. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={openConsentPreferences}
    >
      Cookie preferences
    </button>
  );
}
