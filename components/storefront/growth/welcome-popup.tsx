"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Leaf, Tag, Truck } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { trackClient } from "@/components/storefront/behavior-tracker";
import { formatPrice } from "@/lib/format";

const SEEN_KEY = "nut_welcome_seen";
const DAY_MS = 86_400_000;
const DELAY_MS = 10_000;
const SCROLL_TRIGGER = 0.4;

const HIDE_ON = ["/checkout", "/quiz", "/login", "/register"];

/**
 * Welcome popup — first-time, logged-out visitors only, never during checkout,
 * at most once per 24h. Triggers after 10s OR 40% scroll (whichever first).
 *
 * Copy is truthful by construction: the offer line is the admin's (Growth) text,
 * and the shipping line is built from the LIVE free-shipping threshold, so it can
 * never disagree with the cart. No customer-count or popularity claims.
 */
export function WelcomePopup({
  isLoggedIn,
  title,
  subtitle,
  freeShippingThreshold,
}: {
  isLoggedIn: boolean;
  /** Heading. */
  title: string;
  /** Offer line (Admin → Growth). */
  subtitle: string;
  /** Paise; null when free shipping is switched off (line hidden). */
  freeShippingThreshold: number | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const firedRef = useRef(false);

  const eligible = useCallback(() => {
    if (isLoggedIn) return false;
    if (HIDE_ON.some((p) => pathname.startsWith(p))) return false;
    try {
      const at = Number(localStorage.getItem(SEEN_KEY) || 0);
      if (at && Date.now() - at < DAY_MS) return false;
    } catch {
      /* storage blocked — allow */
    }
    return true;
  }, [isLoggedIn, pathname]);

  useEffect(() => {
    if (!eligible()) return;

    const fire = () => {
      if (firedRef.current) return;
      firedRef.current = true;
      try {
        localStorage.setItem(SEEN_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      setOpen(true);
      trackClient({ type: "POPUP_VIEW", path: pathname });
    };

    const timer = window.setTimeout(fire, DELAY_MS);
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_TRIGGER) fire();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [eligible, pathname]);

  function shopNow() {
    trackClient({ type: "POPUP_CONVERT", source: "shop-now" });
    setOpen(false);
    router.push("/products");
  }

  const shippingLine =
    freeShippingThreshold && freeShippingThreshold > 0
      ? `Enjoy free shipping on orders above ${formatPrice(freeShippingThreshold)}.`
      : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* `sm:max-w-sm` (not a bare `max-w-sm`) keeps the base DialogContent's
          `max-w-[calc(100%-2rem)]` below `sm`, so the dialog stays inside a 320px
          viewport; the base `overflow-y-auto` lets it scroll on a short phone. */}
      <DialogContent className="gap-0 rounded-3xl border-none p-0 sm:max-w-sm [&>[data-slot=dialog-close]]:text-surface-deep-foreground [&>[data-slot=dialog-close]]:opacity-90">
        <div className="surface-rich relative rounded-t-3xl px-6 pt-8 pb-7 text-center text-surface-deep-foreground">
          <Leaf className="mx-auto size-8 text-gold" strokeWidth={1.5} aria-hidden />
          <DialogTitle className="mt-4 font-heading text-[26px] leading-tight font-bold text-surface-deep-foreground">
            {title}
          </DialogTitle>
        </div>

        <div className="p-5 sm:p-6">
          <DialogDescription asChild>
            <ul className="space-y-2.5">
              <li className="animate-fade-up flex items-start gap-3 rounded-2xl bg-secondary/60 px-4 py-3.5 text-sm leading-relaxed text-foreground shadow-elev-1 dark:bg-secondary/40">
                <Tag className="mt-0.5 size-4.5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                <span className="min-w-0">{subtitle}</span>
              </li>
              {shippingLine && (
                <li className="animate-fade-up fade-delay-1 flex items-start gap-3 rounded-2xl bg-secondary/60 px-4 py-3.5 text-sm leading-relaxed text-foreground shadow-elev-1 dark:bg-secondary/40">
                  <Truck className="mt-0.5 size-4.5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                  <span className="min-w-0">{shippingLine}</span>
                </li>
              )}
            </ul>
          </DialogDescription>

          <Button
            onClick={shopNow}
            className="btn-rich animate-fade-up fade-delay-2 mt-5 h-auto min-h-12 w-full py-2.5 text-[15px] font-semibold whitespace-normal shadow-elev-2"
          >
            Shop Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
