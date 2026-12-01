"use client";

import { couponValueLabel } from "@/lib/coupon-label";
import type { CouponMessage } from "@/lib/coupon-progress";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Tag, X } from "lucide-react";
import { applyCoupon } from "@/lib/actions/checkout";
import { cn } from "@/lib/utils";

type PublicCoupon = {
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxDiscount: number | null;
  minOrder: number | null;
};

/**
 * Collapsible "Have a coupon?" for the cart. Signed-in shoppers get the code
 * validated by the existing server action (the discount itself always comes
 * from the server's pricing preview); signed-out shoppers have it saved and
 * applied for them at checkout after they sign in. No coupon rules live here.
 */
export function CartCoupon({
  code,
  signedIn,
  items,
  publicCoupons,
  message,
  onApply,
  onRemove,
}: {
  /** The applied/saved code, if any. */
  code: string | null;
  signedIn: boolean;
  items: { variantId: string; quantity: number }[];
  publicCoupons: PublicCoupon[];
  /** What to say about the saved code (lib/coupon-progress#cartCouponMessage). */
  message: CouponMessage | null;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function apply(raw?: string) {
    const c = (raw ?? input).trim().toUpperCase();
    if (!c) return;
    setError(null);
    if (!signedIn) {
      onApply(c);
      setInput("");
      return;
    }
    start(async () => {
      const res = await applyCoupon({ code: c, items });
      if (res.ok) {
        onApply(res.code);
        setInput("");
      } else if (res.reason === "MIN_ORDER") {
        // A real code that only needs a bigger cart: keep it, and the status line
        // shows "Add ₹X more…" and updates as the cart changes (the server
        // re-checks it on every pricing preview and again at checkout).
        onApply(c);
        setInput("");
      } else if (res.reason === "ALREADY_USED") {
        setError(`You've already used ${c}.`);
      } else {
        setError(res.error);
      }
    });
  }

  if (code) {
    return (
      <div
        className={cn(
          "rounded-lg border border-dashed px-3 py-2.5 text-[13px]",
          message?.tone === "applied"
            ? "border-leaf/50 bg-leaf-wash"
            : message?.tone === "error"
              ? "border-destructive/40 bg-destructive/5"
              : "border-foreground/25 bg-card",
        )}
      >
        <div className="flex items-center gap-2">
          <Tag
            aria-hidden
            className={cn("size-4 shrink-0", message?.tone === "applied" ? "text-leaf-text" : "text-muted-foreground")}
          />
          {/* Polite live region: the status changes as the cart changes. */}
          <p className="min-w-0 flex-1" role="status" aria-live="polite">
            <span className={cn(message?.tone === "applied" ? "font-semibold" : message?.tone === "error" ? "text-destructive" : "text-foreground")}>
              {message?.text ?? code}
            </span>
          </p>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove coupon ${code}`}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="cart-coupon-panel"
        className="flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Tag aria-hidden className="size-4 text-primary" />
        <span className="flex-1">Have a coupon code?</span>
        <ChevronDown aria-hidden className={cn("size-4 text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open && (
        <div id="cart-coupon-panel" className="border-t border-border px-3 pt-3 pb-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              apply();
            }}
            className="flex gap-2"
          >
            <label htmlFor="cart-coupon" className="sr-only">
              Coupon code
            </label>
            <input
              id="cart-coupon"
              value={input}
              onChange={(e) => {
                setInput(e.target.value.toUpperCase());
                setError(null);
              }}
              placeholder="Enter code"
              autoComplete="off"
              autoCapitalize="characters"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "cart-coupon-error" : undefined}
              className="h-10 min-w-0 flex-1 rounded-md border border-input bg-card px-3 text-base tracking-wide uppercase outline-none placeholder:normal-case placeholder:tracking-normal focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 sm:text-sm"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-primary px-4 text-sm font-semibold text-primary outline-none hover:bg-brand-wash focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
              Apply
            </button>
          </form>
          {error && (
            <p id="cart-coupon-error" role="alert" className="mt-2 text-[13px] text-destructive">
              {error}
            </p>
          )}
          {publicCoupons.length > 0 && (
            <div className="mt-3">
              <p className="text-xs text-muted-foreground">Available offers</p>
              <ul className="mt-1.5 flex flex-wrap gap-2">
                {publicCoupons.map((c) => (
                  <li key={c.code}>
                    <button
                      type="button"
                      onClick={() => apply(c.code)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-foreground/30 bg-card px-3 text-xs outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="font-mono font-semibold tracking-wide">{c.code}</span>
                      <span className="text-muted-foreground">
                        {couponValueLabel(c)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <Link href="/offers" className="mt-2 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline">
                All offers
              </Link>
            </div>
          )}
          {!signedIn && (
            <p className="mt-2 text-xs text-muted-foreground">We&apos;ll check and apply it at checkout once you&apos;re signed in.</p>
          )}
        </div>
      )}
    </div>
  );
}
