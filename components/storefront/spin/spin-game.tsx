"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  LogIn,
  MailCheck,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyCouponButton } from "@/components/storefront/copy-coupon-button";
import { SpinWheel, rotationFor } from "@/components/storefront/spin/spin-wheel";
import { Marigold } from "@/components/storefront/spin/spin-motifs";
import { ProductPhoto } from "@/components/storefront/product-photo";
import { claimSpinAction, sendSpinVerificationEmail, spinAction } from "@/lib/actions/spin";
import { formatDate, formatDateTime } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { PublicCampaign, SpinView } from "@/lib/spin/service";

const SPIN_MS = 4800;

type Phase = "idle" | "requesting" | "spinning" | "claiming" | "done";

/**
 * The /spin game: page header + stage (wheel with its Spin button directly
 * beneath) + one panel that walks the shopper through every state (spin →
 * result → sign in / verify → saved code → used). `showWheel` is false when the
 * campaign has ended but this browser still holds a win — the offer is shown
 * on its own rather than on a one-segment wheel.
 */
export function SpinGame({
  campaign,
  initialView,
  signedIn,
  pendingClaim,
  needsVerification,
  phoneVerifyAvailable,
  header,
  showWheel = true,
  logoUrl = null,
}: {
  campaign: PublicCampaign;
  initialView: SpinView | null;
  signedIn: boolean;
  pendingClaim: boolean;
  needsVerification: boolean;
  phoneVerifyAvailable: boolean;
  header?: React.ReactNode;
  showWheel?: boolean;
  /** Brand logo for the wheel hub. */
  logoUrl?: string | null;
}) {
  const router = useRouter();
  const percents = campaign.percents;
  const indexOf = (p: number) => Math.max(0, percents.indexOf(p));

  const [view, setView] = useState<SpinView | null>(initialView);
  const [phase, setPhase] = useState<Phase>(
    initialView ? (signedIn && pendingClaim ? "claiming" : "done") : "idle",
  );
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  // Before a spin a segment sits squarely under the pointer (reads as intentional).
  const [rotation, setRotation] = useState(() =>
    rotationFor(initialView ? indexOf(initialView.percent) : 0, percents.length, 0, 0),
  );
  const [duration, setDuration] = useState(0);
  // Why the last claim attempt failed. Terminal codes end the claim flow; any
  // other failure (network, timeout) offers a retry — never an endless spinner.
  const [claimError, setClaimError] = useState<string | null>(null);
  // Signed in, but claiming needs a verified email/phone first (server-enforced).
  const [unverified, setUnverified] = useState(needsVerification);
  const claimedOnce = useRef(false);

  async function claim() {
    setPhase("claiming");
    setError(null);
    setErrorCode(null);
    setClaimError(null);
    const res = await claimSpinAction();
    if (res.ok) {
      setView(res.view); // a moved offer explains itself via view.reassignedFrom
      setUnverified(false);
      router.refresh();
    } else if (res.code === "UNVERIFIED") {
      setUnverified(true); // the verify panel explains + offers the recovery path
    } else {
      setError(res.error);
      setErrorCode(res.code ?? null);
      setClaimError(res.code ?? "RETRY");
      if (res.code === "EXPIRED") setView((v) => (v ? { ...v, status: "EXPIRED" } : v));
    }
    setPhase("done");
  }

  // Back from sign-in with an unclaimed win in this browser → claim it.
  useEffect(() => {
    if (!(signedIn && pendingClaim) || claimedOnce.current) return;
    claimedOnce.current = true;
    void claim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, pendingClaim]);

  async function spin() {
    if (phase !== "idle") return;
    setError(null);
    setErrorCode(null);
    setPhase("requesting");
    const res = await spinAction();
    if (!res.ok) {
      setError(res.error);
      setErrorCode(res.code ?? null);
      setPhase("idle");
      return;
    }
    if (res.needsVerification) setUnverified(true);
    const reduced = prefersReducedMotion();
    const jitter = (Math.random() - 0.5) * 2; // cosmetic only
    setDuration(reduced ? 0 : SPIN_MS);
    setRotation((r) => rotationFor(indexOf(res.view.percent), percents.length, r, reduced ? 0 : 5, jitter));
    if (reduced) {
      setView(res.view);
      setPhase("done");
      router.refresh();
      return;
    }
    setPhase("spinning");
    window.setTimeout(() => {
      setView(res.view);
      setPhase("done");
      router.refresh();
    }, SPIN_MS + 150);
  }

  const busy = phase === "requesting" || phase === "spinning" || phase === "claiming";
  const showResult = phase === "done" && view;
  // Only highlight the winning segment once the wheel has come to rest.
  const highlight = showResult && view.status !== "EXPIRED" ? indexOf(view.percent) : null;
  const topPercent = Math.max(0, ...percents);

  // Phones: when the wheel stops, bring the result into view if it landed
  // below the fold. Desktop shows it beside the wheel, so nothing moves there.
  const resultRef = useRef<HTMLDivElement>(null);
  const settledFromSpin = useRef(false);
  useEffect(() => {
    if (phase === "spinning") settledFromSpin.current = true;
    if (phase !== "done" || !settledFromSpin.current) return;
    settledFromSpin.current = false;
    const el = resultRef.current;
    if (!el || window.matchMedia("(min-width: 1024px)").matches) return;
    if (el.getBoundingClientRect().top > window.innerHeight * 0.6) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }
  }, [phase]);

  // The result is a white "voucher" card on the stage; the live region itself
  // is always mounted so screen readers hear each state change.
  const cardClass =
    "relative overflow-hidden rounded-md bg-card text-card-foreground shadow-(--spin-card-shadow)";
  const result = (
    <div ref={resultRef} aria-live="polite" className="min-w-0 scroll-mt-24">
      {phase === "claiming" && (
        <div className={cn(cardClass, "flex items-center gap-3 px-5 py-6 text-[15px] text-muted-foreground sm:px-7")}>
          <Loader2 className="size-5 animate-spin text-primary" aria-hidden /> Saving your offer to your account…
        </div>
      )}
      {phase === "spinning" && <p className="sr-only">Spinning…</p>}
      {showResult && (
        <div className={cn(cardClass, "motion-safe:animate-fade-up")}>
          <ResultPanel
            view={view}
            signedIn={signedIn}
            unverified={unverified}
            phoneVerifyAvailable={phoneVerifyAvailable}
            claimError={claimError}
            claimMessage={claimError ? error : null}
            onClaim={claim}
          />
        </div>
      )}
    </div>
  );

  // No wheel (campaign ended, this browser still holds a win): the offer alone.
  if (!showWheel) {
    return (
      <div className="grid max-w-2xl gap-y-7 sm:gap-y-9">
        {header}
        {result}
      </div>
    );
  }

  // Layout: the wheel and its Spin button are ONE unit (the stage) so the
  // control can never drift away from the game. Phones: header → stage →
  // result. Desktop: header + result on the left, the stage on the right; the
  // 1fr spacer rows centre the left column against the stage.
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-y-7 sm:gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-20 lg:gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:gap-x-28">
      {header && <div className="lg:col-start-1 lg:row-start-2">{header}</div>}

      <div className="flex flex-col items-center lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-center">
        {/* Phones: sized from the viewport height too, so wheel + button fit the
            first screen (below the header) without scrolling. */}
        <SpinWheel
          percents={percents}
          rotation={rotation}
          durationMs={duration}
          highlightIndex={highlight}
          logoUrl={logoUrl}
          halo
          className="w-[clamp(12.5rem,calc(100svh-26rem),19rem)] max-w-[calc(100%-2.5rem)] sm:w-[22rem] lg:w-[calc(100%-3rem)]"
        />

        {/* Fixed-height control slot directly under the wheel: the button, and
            then its "used" state, occupy the same box — nothing jumps. */}
        <div className="mt-8 flex h-14 w-full max-w-[19rem] items-center justify-center sm:mt-10 sm:max-w-[22rem]">
          {view ? (
            <p className="flex items-center gap-2 text-sm font-medium text-(--spin-fg-muted)">
              <CheckCircle2 className="size-4 text-(--spin-forest)" aria-hidden /> Spin used — one per account
            </p>
          ) : (
            // Native button: the shared Button's unlayered elevation would
            // override the pressed "edge" that makes this read as a game control.
            <button
              type="button"
              onClick={spin}
              disabled={busy}
              aria-describedby="spin-rules"
              className="inline-flex h-full w-full items-center justify-center gap-2.5 rounded-md bg-(--spin-cta) text-[17px] font-semibold tracking-[0.01em] text-(--spin-cta-fg) shadow-[0_4px_0_var(--spin-cta-edge),0_14px_24px_-14px_oklch(0.45_0.14_50/0.8)] transition-[transform,box-shadow,background-color] duration-150 outline-none select-none hover:bg-(--spin-cta-hover) focus-visible:ring-[3px] focus-visible:ring-(--spin-forest) focus-visible:ring-offset-2 focus-visible:ring-offset-(--spin-ground) active:translate-y-[3px] active:shadow-[0_1px_0_var(--spin-cta-edge)] disabled:cursor-progress disabled:translate-y-[3px] disabled:shadow-[0_1px_0_var(--spin-cta-edge)] motion-reduce:transition-none"
            >
              {busy ? (
                <Loader2 className="size-[18px] animate-spin" aria-hidden />
              ) : (
                <RotateCw className="size-[18px]" strokeWidth={2.25} aria-hidden />
              )}
              {busy ? "Spinning…" : "Spin the wheel"}
            </button>
          )}
        </div>

        {!view && (
          <div className="mt-4 w-full max-w-[19rem] text-center sm:max-w-[22rem]">
            {error && (
              <Notice tone={toneFor(errorCode)} role="alert" className="mb-4 text-left">
                {error}{" "}
                <Link href="/products" className="font-medium whitespace-nowrap underline underline-offset-4">
                  Continue shopping
                </Link>
              </Notice>
            )}
            <p id="spin-rules" className="text-sm leading-relaxed text-pretty text-(--spin-fg-muted)">
              {topPercent > 0 && (
                <span className="block font-semibold text-(--spin-fg)">Win up to {topPercent}% off one selected product</span>
              )}
              {signedIn
                ? "One spin per account. Your offer is saved once your email or phone is verified."
                : `One spin per account. Sign in afterwards to claim — your win is held here for ${campaign.claimWindowHours} hours.`}
            </p>
          </div>
        )}
      </div>

      <div className="min-w-0 lg:col-start-1 lg:row-start-3">{result}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Result panel
// ---------------------------------------------------------------------------

const TERMINAL_CLAIM_ERRORS = new Set(["EXPIRED", "NOT_FOUND", "ALREADY_CLAIMED", "CLAIM_LIMIT"]);

type Tone = "info" | "success" | "warning" | "error";

/** Expected situations read as information or a gentle warning — red is for real failures only. */
function toneFor(code: string | null | undefined): Tone {
  switch (code) {
    case "PRIZE_UNAVAILABLE":
    case "NO_STOCK":
    case "RATE_LIMITED":
      return "warning";
    case "NO_CAMPAIGN":
    case "EXPIRED":
    case "CLAIM_LIMIT":
    case "ALREADY_CLAIMED":
    case "NOT_FOUND":
      return "info";
    default:
      return "error";
  }
}

const TONE: Record<Tone, { box: string; icon: LucideIcon; iconClass: string }> = {
  // Opaque grounds: an idle-state notice sits directly on the dark stage.
  info: { box: "border-border bg-oat text-foreground", icon: Info, iconClass: "text-muted-foreground" },
  success: { box: "border-primary/20 bg-sage text-foreground", icon: CheckCircle2, iconClass: "text-primary" },
  warning: { box: "border-gold/60 bg-oat text-foreground", icon: Clock, iconClass: "text-gold-foreground" },
  error: { box: "border-destructive/30 bg-card text-destructive", icon: AlertCircle, iconClass: "" },
};

function Notice({
  tone,
  role,
  className,
  children,
}: {
  tone: Tone;
  role?: "alert" | "status";
  className?: string;
  children: React.ReactNode;
}) {
  const t = TONE[tone];
  const Icon = t.icon;
  return (
    <div role={role} className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed", t.box, className)}>
      <Icon className={cn("mt-0.5 size-4 shrink-0", t.iconClass)} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const primaryBtn = "h-12 w-full rounded-lg px-6 text-[15px] sm:w-auto";
const secondaryBtn = "h-12 w-full rounded-lg border-foreground/20 bg-transparent px-6 text-[15px] hover:bg-oat sm:w-auto";

/** Voucher tear line across the card, notched in the stage colour at both edges. */
function Perforation() {
  return (
    <div aria-hidden className="relative -mx-5 mt-5 border-t-2 border-dashed border-border sm:-mx-7 sm:mt-6">
      <span className="absolute -top-[9px] -left-2 size-4 rounded-full bg-(--spin-ground)" />
      <span className="absolute -top-[9px] -right-2 size-4 rounded-full bg-(--spin-ground)" />
    </div>
  );
}

function ResultPanel({
  view,
  signedIn,
  unverified,
  phoneVerifyAvailable,
  claimError,
  claimMessage,
  onClaim,
}: {
  view: SpinView;
  signedIn: boolean;
  unverified: boolean;
  phoneVerifyAvailable: boolean;
  claimError: string | null;
  claimMessage: string | null;
  onClaim: () => void;
}) {
  const sizes = view.variantLabels.length > 0 ? view.variantLabels.join(" · ") : null;
  const used = view.status === "REDEEMED" || Boolean(view.coupon?.used);
  const expired = view.status === "EXPIRED";
  const eyebrow = expired ? "Win expired" : used ? "Offer used" : view.status === "AWARDED" ? "You won" : "Your offer";

  const live = !expired && !used;
  return (
    <div>
      {/* Ticket stub: the discount itself, on saffron while it can be used. */}
      <div
        className={cn(
          "relative flex items-end justify-between gap-4 overflow-hidden px-5 pt-5 pb-4 sm:px-7 sm:pt-6",
          live ? "bg-(--spin-saffron) text-(--spin-ink)" : "bg-(--spin-ground-deep) text-(--spin-fg)",
        )}
      >
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] uppercase">
            {live && <Sparkles className="size-3.5" aria-hidden />}
            {eyebrow}
          </p>
          <h2 className="mt-1 font-heading text-[2.75rem] leading-none font-medium tracking-[-0.02em] sm:text-[3.25rem]">
            {view.percent}%<span className="ml-2 text-[0.5em] tracking-normal">off</span>
          </h2>
        </div>
        {live && <Marigold className="-mr-3 -mb-6 size-20 shrink-0 opacity-95 sm:size-24" />}
      </div>

      <div className="px-5 pt-5 pb-6 sm:px-7 sm:pb-7">
        {/* The prize product. */}
        <div className="flex items-center gap-4">
          {view.image && (
            <div
              className={cn(
                "relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-sm bg-oat sm:w-[4.5rem]",
                (expired || used) && "opacity-60 grayscale",
              )}
            >
              <ProductPhoto src={view.image} alt="" sizes="72px" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[15px] leading-snug font-semibold text-foreground sm:text-base">{view.productName}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {sizes ? <span className="text-foreground">{sizes}</span> : null}
              {sizes ? " · " : ""}On this product only — not the rest of your cart.
            </p>
          </div>
        </div>

        <Perforation />

      {view.reassignedFrom && !expired && (
        <Notice tone="info" className="mt-5">
          {view.reassignedFrom} sold out before your offer was claimed, so we moved your {view.percent}% offer to{" "}
          {view.productName} — same discount.
        </Notice>
      )}

      {/* ---- expired ---- */}
      {expired && (
        <>
          <Notice tone="info" className="mt-5">
            This win wasn&apos;t claimed by {formatDateTime(view.claimBy)}, so it has expired.
          </Notice>
          <div className="mt-6">
            <Button asChild variant="outline" className={secondaryBtn}>
              <Link href="/products">Continue shopping</Link>
            </Button>
          </div>
        </>
      )}

      {/* ---- won, not yet claimed ---- */}
      {view.status === "AWARDED" && !signedIn && (
        <>
          <p className="mt-5 text-[15px] leading-relaxed text-foreground">
            Sign in or create an account to claim it — it&apos;s then saved to your account.
          </p>
          <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0 text-sage-deep" aria-hidden />
            <span>
              Held on this device until{" "}
              <span className="font-medium whitespace-nowrap text-foreground">{formatDateTime(view.claimBy)}</span>
            </span>
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className={primaryBtn}>
              <Link href="/login?callbackUrl=/spin">
                <LogIn className="size-4" aria-hidden /> Sign in to claim
              </Link>
            </Button>
            <Button asChild variant="outline" className={secondaryBtn}>
              <Link href="/register?callbackUrl=%2Fspin">Create an account</Link>
            </Button>
          </div>
        </>
      )}

      {view.status === "AWARDED" && signedIn && unverified && (
        <VerifyToClaim claimBy={view.claimBy} phoneVerifyAvailable={phoneVerifyAvailable} onClaim={onClaim} />
      )}

      {view.status === "AWARDED" && signedIn && !unverified && (
        <>
          {claimError && claimMessage ? (
            <Notice tone={toneFor(claimError)} role="alert" className="mt-5">
              {claimMessage}
            </Notice>
          ) : (
            <p className="mt-5 text-[15px] leading-relaxed text-foreground">
              Claim it to save the offer and get your code.
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Signed in but not (yet) claimed: the auto-claim failed or never ran.
                Always offer an explicit action rather than a spinner. */}
            {!(claimError && TERMINAL_CLAIM_ERRORS.has(claimError)) && (
              <Button type="button" onClick={onClaim} className={primaryBtn}>
                {claimError ? "Try again" : "Claim my offer"}
              </Button>
            )}
            {claimError === "ALREADY_CLAIMED" && (
              <Button asChild className={primaryBtn}>
                <Link href="/account">View my saved offer</Link>
              </Button>
            )}
            {claimError && (
              <Button asChild variant="outline" className={secondaryBtn}>
                <Link href="/products">Continue shopping</Link>
              </Button>
            )}
          </div>
        </>
      )}

      {/* ---- claimed: the code + what to do next ---- */}
      {view.coupon && !expired && (
        <>
          {used ? (
            <Notice tone="success" className="mt-5">
              You&apos;ve used this offer — thank you for shopping with us.
            </Notice>
          ) : (
            <>
              <div className="mt-5 rounded-xl border-2 border-dashed border-gold/70 bg-oat px-4 py-4 sm:px-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-oat-foreground/80 uppercase">Your code</p>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xl font-semibold tracking-[0.14em] text-primary sm:text-2xl">
                    {view.coupon.code}
                  </span>
                  <CopyCouponButton code={view.coupon.code} />
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-oat-foreground/80">
                  <CheckCircle2 className="size-3.5 shrink-0 text-primary" aria-hidden />
                  Saved to your account · single use
                  {view.coupon.expiresAt ? ` · valid till ${formatDate(view.coupon.expiresAt)}` : ""}
                </p>
              </div>
              <ol className="mt-5 space-y-2.5 text-sm text-foreground">
                {[
                  `Add ${view.productName}${sizes ? ` (${sizes})` : ""} to your cart.`,
                  `Apply ${view.coupon.code} at checkout — the discount comes off that product.`,
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
                      {i + 1}
                    </span>
                    <span className="min-w-0 pt-0.5 leading-snug">{step}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            {!used && view.productSlug && (
              <Button asChild className={primaryBtn}>
                <Link href={`/products/${view.productSlug}`}>
                  <ShoppingBag className="size-4" aria-hidden /> Shop {view.productName}
                </Link>
              </Button>
            )}
            {used ? (
              <Button asChild variant="outline" className={secondaryBtn}>
                <Link href="/products">Continue shopping</Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className={secondaryBtn}>
                <Link href="/checkout">
                  Go to checkout <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            )}
          </div>
        </>
      )}
      </div>
    </div>
  );
}

/** Recovery path for the verified-claim rule: verify by email link or phone OTP, then claim. */
function VerifyToClaim({
  claimBy,
  phoneVerifyAvailable,
  onClaim,
}: {
  claimBy: string;
  phoneVerifyAvailable: boolean;
  onClaim: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [mail, setMail] = useState<{ ok: boolean; text: string } | null>(null);

  async function sendLink() {
    setSending(true);
    const res = await sendSpinVerificationEmail();
    setMail(res.ok ? { ok: true, text: res.message } : { ok: false, text: res.error });
    setSending(false);
  }

  return (
    <div className="mt-5">
      <p className="flex items-center gap-2 text-[15px] font-medium text-foreground">
        <ShieldCheck className="size-4 text-primary" aria-hidden /> Verify your account to claim
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        To keep offers fair, Spin &amp; Win offers are saved only to accounts with a verified email address or
        phone number. Your win is held until{" "}
        <span className="whitespace-nowrap text-foreground">{formatDateTime(claimBy)}</span>.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="button" onClick={sendLink} disabled={sending} className={primaryBtn}>
          {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MailCheck className="size-4" aria-hidden />}
          Email me a verification link
        </Button>
        {phoneVerifyAvailable && (
          <Button asChild variant="outline" className={secondaryBtn}>
            <Link href="/account/profile">Verify my phone number</Link>
          </Button>
        )}
      </div>
      {mail && (
        <Notice tone={mail.ok ? "success" : "error"} role="status" className="mt-4">
          {mail.text}
        </Notice>
      )}
      <p className="mt-5 text-sm text-muted-foreground">
        Already verified?{" "}
        <button
          type="button"
          onClick={onClaim}
          className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          I&apos;ve verified — claim my offer
        </button>
      </p>
    </div>
  );
}
