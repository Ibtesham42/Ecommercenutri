"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { readConsent, writeConsent, type ConsentChoice } from "@/lib/consent";

/**
 * Cookie choice for third-party measurement. Nothing non-essential is on until
 * the visitor picks; "Reject" and "Accept" carry equal weight. Only the purposes
 * that are actually configured are offered. Lazy-loaded by ConsentGate.
 */
export function ConsentBanner({
  analyticsAvailable,
  marketingAvailable,
  onDone,
}: {
  analyticsAvailable: boolean;
  marketingAvailable: boolean;
  onDone: () => void;
}) {
  const current = readConsent();
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(current?.analytics ?? false);
  const [marketing, setMarketing] = useState(current?.marketing ?? false);

  const save = (c: ConsentChoice) => {
    writeConsent({
      analytics: analyticsAvailable && c.analytics,
      marketing: marketingAvailable && c.marketing,
    });
    onDone();
  };

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-[45] mx-auto max-w-md rounded-2xl border bg-background p-4 text-sm shadow-elev-3 md:bottom-6 md:left-6 md:right-auto md:mx-0"
    >
      <h2 id="consent-title" className="font-heading text-base font-semibold">
        Cookies on NutriYet
      </h2>
      <p className="mt-1.5 leading-relaxed text-muted-foreground">
        We use essential cookies to run the shop. With your permission we also use
        {analyticsAvailable && marketingAvailable
          ? " Google Analytics to understand how the site is used and Meta (Facebook/Instagram) to measure our ads."
          : analyticsAvailable
            ? " Google Analytics to understand how the site is used."
            : " Meta (Facebook/Instagram) to measure our ads."}{" "}
        <Link href="/cookie-policy" className="underline underline-offset-2 hover:text-foreground">
          Cookie policy
        </Link>
      </p>

      {custom && (
        <div className="mt-3 space-y-2.5 rounded-xl bg-secondary/50 p-3">
          {analyticsAvailable && (
            <label className="flex items-center justify-between gap-3">
              <span>
                <span className="block font-medium">Analytics</span>
                <span className="block text-xs text-muted-foreground">Google Analytics</span>
              </span>
              <Switch checked={analytics} onCheckedChange={setAnalytics} aria-label="Allow analytics cookies" />
            </label>
          )}
          {marketingAvailable && (
            <label className="flex items-center justify-between gap-3">
              <span>
                <span className="block font-medium">Marketing</span>
                <span className="block text-xs text-muted-foreground">Meta Pixel (Facebook/Instagram)</span>
              </span>
              <Switch checked={marketing} onCheckedChange={setMarketing} aria-label="Allow marketing cookies" />
            </label>
          )}
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className="h-11" onClick={() => save({ analytics: false, marketing: false })}>
          Reject
        </Button>
        <Button type="button" className="h-11" onClick={() => save({ analytics: true, marketing: true })}>
          Accept
        </Button>
      </div>
      {custom ? (
        <Button type="button" variant="ghost" className="mt-1 h-10 w-full" onClick={() => save({ analytics, marketing })}>
          Save my choices
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => setCustom(true)}
          className="mx-auto mt-1 block min-h-10 px-3 text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          Choose settings
        </button>
      )}
    </section>
  );
}
