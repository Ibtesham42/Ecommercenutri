"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toast } from "sonner";
import { Gift, X, PartyPopper, Copy, Check, Sparkles, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { trackClient } from "@/components/storefront/behavior-tracker";
import { revealWelcomeCoupon } from "@/lib/actions/quiz";

const DISMISS_KEY = "nut_offerbar_dismissed";
const DAY_MS = 86_400_000;

/** Hidden on flows where a promo bar would distract or is irrelevant. */
const HIDE_ON = ["/checkout", "/quiz", "/login", "/register"];

/**
 * Dismissible top offer bar. Renders in normal document flow at the very top
 * (scrolls away — deliberately NOT fixed, so it never fights the sticky header).
 * Mobile-first: a compact single row with a short headline + one primary CTA,
 * expanding to the full message + both CTAs on larger screens. "Get coupon"
 * opens a clear confirmation dialog (with the code + copy + the assessment link)
 * so the user always gets an unmistakable "you've got it" moment, and the
 * assessment stays reachable on mobile. Remembers dismissal for 24h.
 */
export function OfferBar({
  text,
  variant = "bar",
  fallback = null,
}: {
  text: string;
  /** "inline" = quiet text-only content for the storefront utility strip. */
  variant?: "bar" | "inline";
  /** Rendered instead when the offer is hidden (dismissed / excluded route). */
  fallback?: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  // Render the offer on the server/first paint (not after an effect): on a phone
  // the full text wraps to 2–3 lines, so swapping it in late would push the
  // page down (layout shift). Only a visitor who dismissed it sees it removed.
  const [show, setShow] = useState(() => !HIDE_ON.some((p) => pathname.startsWith(p)));
  const [open, setOpen] = useState(false);
  const [coupon, setCoupon] = useState<{ code: string; percent: number; label: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (HIDE_ON.some((p) => pathname.startsWith(p))) {
      setShow(false);
      return;
    }
    try {
      const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
      setShow(!(at && Date.now() - at < DAY_MS));
    } catch {
      setShow(true);
    }
  }, [pathname]);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setShow(false);
  }

  async function getCoupon() {
    if (loading) return;
    setLoading(true);
    trackClient({ type: "STICKY_CLICK", source: "get-coupon" });
    try {
      const c = await revealWelcomeCoupon();
      setCoupon(c);
      setCopied(false);
      setOpen(true);
      // Best-effort auto-copy (works on the tap gesture over HTTPS).
      navigator.clipboard?.writeText(c.code).then(() => setCopied(true)).catch(() => {});
    } catch {
      router.push("/quiz");
    } finally {
      setLoading(false);
    }
  }

  function copyCode() {
    if (!coupon) return;
    navigator.clipboard?.writeText(coupon.code).then(
      () => {
        setCopied(true);
        toast.success("Coupon copied!");
      },
      () => toast.error("Couldn't copy — please note the code."),
    );
  }

  function takeAssessment() {
    trackClient({ type: "STICKY_CLICK", source: "take-assessment" });
    setOpen(false);
    router.push("/quiz");
  }

  if (!show) return <>{fallback}</>;

  const dialog = (
    <OfferDialog
      open={open}
      onOpenChange={setOpen}
      coupon={coupon}
      copied={copied}
      onCopy={copyCode}
      onAssessment={takeAssessment}
    />
  );

  if (variant === "inline") {
    return (
      <>
        <p className="flex min-w-0 items-center justify-center gap-2 sm:justify-start">
          {/* The admin's exact offer text at every width (no shortened mobile
              variant that could drift from the real coupon rules): on a phone it
              wraps in full — never truncated, so the code is always readable. */}
          <span className="min-w-0 text-[11.5px] leading-snug sm:truncate sm:text-xs sm:leading-normal">{text}</span>
          <button
            type="button"
            onClick={getCoupon}
            disabled={loading}
            // after: pads the hit area to ~44px without growing the strip.
            className="relative shrink-0 font-semibold text-haldi underline decoration-haldi/50 underline-offset-4 transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 after:content-[''] hover:decoration-haldi disabled:opacity-70"
          >
            Get coupon
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss offer"
            className="relative -mr-1 grid size-7 shrink-0 place-items-center rounded-sm text-surface-deep-foreground/60 transition-colors after:absolute after:-inset-2 after:content-[''] hover:text-surface-deep-foreground"
          >
            <X className="size-3.5" />
          </button>
        </p>
        {dialog}
      </>
    );
  }

  return (
    <>
      <div className="surface-rich text-surface-deep-foreground">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-2 px-3 py-2 sm:justify-center sm:gap-3 sm:px-4">
          <Gift className="size-4 shrink-0 text-gold" aria-hidden />
          {/* Short headline on mobile, full message from sm up. */}
          <p className="min-w-0 flex-1 truncate text-[13px] font-medium sm:flex-none sm:text-sm">
            {text}
          </p>
          <button
            type="button"
            onClick={getCoupon}
            disabled={loading}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-gold px-3.5 text-xs font-semibold text-gold-foreground shadow-elev-1 transition-transform hover:brightness-105 disabled:opacity-70 motion-safe:active:scale-95"
          >
            <Gift className="size-3.5" />
            <span className="sm:hidden">Get</span>
            <span className="hidden sm:inline">Get Coupon</span>
          </button>
          <button
            type="button"
            onClick={takeAssessment}
            className="hidden h-8 shrink-0 items-center rounded-full border border-white/30 px-3.5 text-xs font-semibold transition-colors hover:bg-white/10 sm:inline-flex"
          >
            Take Assessment
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss offer"
            className="grid size-8 shrink-0 place-items-center rounded-full text-surface-deep-foreground/70 transition-colors hover:bg-white/10 hover:text-surface-deep-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {dialog}
    </>
  );
}

/** The coupon confirmation dialog — shared by both variants. */
function OfferDialog({
  open,
  onOpenChange,
  coupon,
  copied,
  onCopy,
  onAssessment,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coupon: { code: string; percent: number; label: string } | null;
  copied: boolean;
  onCopy: () => void;
  onAssessment: () => void;
}) {
  // Clear confirmation: the user sees exactly what they got.
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Same 320px fix as welcome-popup.tsx: `sm:max-w-sm` (not a bare
          `max-w-sm`) keeps the base DialogContent's viewport-relative sizing
          below `sm`, and `overflow-hidden` moves to the header div's own
          rounded top corners instead of shadowing the base's internal scroll. */}
      <DialogContent className="rounded-3xl p-0 sm:max-w-sm">
        <DialogHeader className="sr-only">
          <DialogTitle>Your welcome coupon</DialogTitle>
        </DialogHeader>
        <div className="surface-rich overflow-hidden rounded-t-3xl px-6 py-6 text-center text-surface-deep-foreground">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-white/10">
            <PartyPopper className="size-7 text-gold" />
          </span>
          <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight">You&apos;ve got {coupon?.label ?? "your offer"}!</h2>
          <p className="mt-1 text-sm text-surface-deep-foreground/80">Valid on eligible orders. Apply it at checkout.</p>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3">
            <span className="font-mono text-xl font-bold tracking-[0.2em] text-primary">{coupon?.code}</span>
            <Button size="sm" variant="outline" onClick={onCopy} className="shrink-0 gap-1.5">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {copied ? "Already copied to your clipboard." : "Tap Copy, then paste it at checkout."}
          </p>
          <Button onClick={() => onOpenChange(false)} className="mt-4 h-11 w-full font-semibold">
            Got it
          </Button>
          <button
            type="button"
            onClick={onAssessment}
            className="mx-auto mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-primary transition-colors hover:underline"
          >
            <Sparkles className="size-4" /> Take the free Health Assessment <ArrowRight className="size-3.5" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
