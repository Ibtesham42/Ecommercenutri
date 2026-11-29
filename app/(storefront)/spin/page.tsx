import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import { formatPrice } from "@/lib/format";
import { productCardSelect } from "@/lib/queries/products";
import { getWishlistProductIds } from "@/lib/queries/wishlist";
import { isPhoneAuthEnabled } from "@/lib/otp";
import { getStoreSettings } from "@/lib/queries/settings";
import {
  SPIN_COOKIE,
  canClaimSpin,
  getLiveCampaign,
  hashToken,
  toPublicCampaign,
  toSpinView,
} from "@/lib/spin/service";
import { resolveSpinPage } from "@/lib/spin/page-state";
import { PageBreadcrumb } from "@/components/storefront/page-breadcrumb";
import { ProductGrid } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { SpinGame } from "@/components/storefront/spin/spin-game";
import { SpinWheel } from "@/components/storefront/spin/spin-wheel";
import { Marigold, Toran } from "@/components/storefront/spin/spin-motifs";

export const metadata: Metadata = buildMetadata({
  title: "Spin & Win",
  description: "Spin the Nutriyet wheel for an offer on selected natural foods.",
  path: "/spin",
  noindex: true,
});

const SALE_RULE: Record<string, string> = {
  BEST_OF: "Offers don't stack on sale prices — you simply pay whichever price is lower.",
  EXCLUDE: "Items that are already on sale aren't discounted further.",
  STACK: "The offer is applied on top of the current price.",
};

export default async function SpinPage() {
  const [user, campaign, jar, settings] = await Promise.all([
    getCurrentUser(),
    getLiveCampaign(),
    cookies(),
    getStoreSettings(),
  ]);

  const token = jar.get(SPIN_COOKIE)?.value;
  const [userSpin, tokenSpin, verified] = await Promise.all([
    user && campaign
      ? prisma.spinResult.findUnique({ where: { campaignId_userId: { campaignId: campaign.id, userId: user.id } } })
      : null,
    token ? prisma.spinResult.findUnique({ where: { tokenHash: hashToken(token) } }) : null,
    user ? canClaimSpin(user.id) : false,
  ]);
  const { spin, pendingClaim, needsVerification } = resolveSpinPage({
    liveCampaignId: campaign?.id ?? null,
    signedIn: Boolean(user),
    verified,
    userSpin,
    tokenSpin,
  });
  const view = spin ? await toSpinView(spin) : null;

  // The product grid is for an offer that can still be used — never for an
  // expired win or an offer that's already been redeemed.
  const offerUsable =
    view !== null &&
    (view.status === "AWARDED" || (view.status === "CLAIMED" && !view.coupon?.used));
  const [prizeProduct, wishlistIds] = offerUsable
    ? await Promise.all([
        prisma.product.findFirst({ where: { id: view.productId, isActive: true }, select: productCardSelect }),
        getWishlistProductIds(),
      ])
    : [null, [] as string[]];

  const publicCampaign = campaign ? toPublicCampaign(campaign) : null;
  const topPercent = publicCampaign ? Math.max(0, ...publicCampaign.percents) : 0;
  // How to play — three short steps, every fact taken from the campaign itself.
  const steps = publicCampaign
    ? [
        { title: "Spin once", body: "One spin per account" },
        { title: `Claim within ${publicCampaign.claimWindowHours} hours`, body: "Sign in with a verified email or phone" },
        { title: "Shop your offer", body: `Up to ${topPercent}% off one selected product` },
      ]
    : [];

  // Header on the stage. With the wheel on screen, phones drop the intro and
  // the steps (the caption under the Spin button says the same) so wheel +
  // button stay in the first screen. Tablets centre it above the wheel.
  const header = (withWheel: boolean, title = "A little fun. A little reward.", intro?: string) => (
    <header className={withWheel ? "md:max-lg:mx-auto md:max-lg:max-w-xl md:max-lg:text-center" : undefined}>
      <p className={`flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-(--spin-accent) uppercase ${withWheel ? "md:max-lg:justify-center" : ""}`}>
        <Marigold className="size-5" />
        Spin &amp; Win
      </p>
      <h1 className="mt-3 font-heading text-[2rem] leading-[1.05] font-normal tracking-[-0.02em] text-balance text-(--spin-fg) sm:text-[2.75rem] lg:text-[3.5rem]">
        {title}
      </h1>
      <p
        className={`mt-3 max-w-xl text-[15px] leading-relaxed text-(--spin-fg-muted) sm:mt-4 sm:text-lg ${withWheel ? "max-sm:hidden md:max-lg:mx-auto" : ""}`}
      >
        {intro ??
          (topPercent > 0
            ? `Spin for a chance to win up to ${topPercent}% off selected favourites. The offer applies only to the product you win — not your whole cart.`
            : "Spin once for an offer on one of our selected favourites. It applies only to the product you win — not your whole cart.")}
      </p>
      {/* Before the spin only — afterwards the ticket takes this place. */}
      {withWheel && !view && steps.length > 0 && (
        <ol className="mt-8 hidden gap-x-7 gap-y-4 sm:grid sm:grid-cols-3 md:max-lg:text-left lg:mt-10 lg:max-w-xl lg:grid-cols-1 lg:gap-y-5 xl:max-w-none xl:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--spin-forest) font-heading text-[15px] text-(--spin-cream) tabular-nums">
                {i + 1}
              </span>
              <span className="pt-0.5 text-sm leading-snug">
                <span className="block font-semibold text-(--spin-fg)">{step.title}</span>
                <span className="text-(--spin-fg-muted)">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </header>
  );

  return (
    <div>
      <div className="shop-container pt-4 pb-4 sm:pt-6 sm:pb-6">
        <PageBreadcrumb items={[{ name: "Home", href: "/" }, { name: "Spin & Win" }]} />
      </div>
      {/* The stage: one festive cream band, a toran strung along its top edge,
          holds the whole game in every state. overflow-hidden clips the
          wheel's sun rays at the screen edge on phones. */}
      <section aria-label="Spin & Win" className="spin-stage relative overflow-hidden border-b-4 border-double border-(--spin-gold-deep)/60">
        <Toran className="absolute inset-x-0 top-0" />
        <div className="shop-container pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-20">
          {publicCampaign ? (
            <SpinGame
              campaign={publicCampaign}
              initialView={view}
              signedIn={Boolean(user)}
              pendingClaim={pendingClaim}
              needsVerification={needsVerification}
              phoneVerifyAvailable={isPhoneAuthEnabled()}
              header={header(true)}
              logoUrl={settings.logo}
            />
          ) : view ? (
            // Campaign paused/ended but this browser still holds a win — it
            // stays claimable (claims are honoured after a pause). No wheel:
            // the offer is shown on its own.
            <SpinGame
              campaign={{
                id: "",
                name: "",
                percents: [view.percent],
                endsAt: null,
                claimWindowHours: 0,
                offerValidDays: 0,
                minOrder: null,
                maxDiscount: null,
                saleMode: "BEST_OF",
              }}
              initialView={view}
              signedIn={Boolean(user)}
              pendingClaim={pendingClaim}
              needsVerification={needsVerification}
              phoneVerifyAvailable={isPhoneAuthEnabled()}
              header={header(false)}
              showWheel={false}
            />
          ) : (
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-center lg:gap-16 xl:gap-24">
              <div className="max-w-2xl">
                {header(
                  false,
                  "Spin & Win isn’t running right now",
                  "New offers are added from time to time — keep an eye on this space. Meanwhile, today’s offers are open to everyone.",
                )}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    className="h-12 rounded-md border-transparent bg-(--spin-cta) px-6 text-[15px] font-semibold text-(--spin-cta-fg) hover:bg-(--spin-cta-hover)"
                  >
                    <Link href="/offers">
                      Browse offers <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-md border-(--spin-fg)/30 bg-transparent px-6 text-[15px] text-(--spin-fg) hover:bg-(--spin-ground-deep) hover:text-(--spin-fg)"
                  >
                    <Link href="/products">Shop all products</Link>
                  </Button>
                </div>
              </div>
              {/* Resting wheel (desktop): keeps the page's identity while nothing runs —
                  unlabelled, so it never implies an offer. */}
              <SpinWheel
                percents={[1, 2, 3, 4, 5, 6]}
                rotation={0}
                durationMs={0}
                showLabels={false}
                logoUrl={settings.logo}
                className="hidden w-full opacity-45 grayscale-[30%] lg:block"
              />
            </div>
          )}
        </div>
      </section>

      {prizeProduct && (
        <section aria-labelledby="spin-products">
          <div className="shop-container shop-section">
            <h2 id="spin-products" className="font-heading text-heading font-medium text-foreground">
              Your offer applies to
            </h2>
            <p className="mt-2 text-[15px] text-muted-foreground">
              {view?.status === "AWARDED"
                ? "Add it to your cart — the discount applies at checkout once your offer is claimed."
                : "Add it to your cart and apply your code at checkout."}
            </p>
            <ProductGrid
              products={[prizeProduct]}
              wishlistedIds={wishlistIds}
              className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
            />
          </div>
        </section>
      )}

      {campaign && (
        <section aria-labelledby="spin-terms" className={prizeProduct ? "border-t border-border" : undefined}>
          <div className="shop-container shop-section">
            <h2 id="spin-terms" className="font-heading text-heading font-medium text-foreground">
              How it works
            </h2>
            <ol className="mt-7 grid gap-6 sm:grid-cols-3 sm:gap-8">
              {[
                ["Spin once", "Your result is decided and saved securely by us — one spin per account."],
                ["Claim it", "Sign in with a verified email or phone, and the offer is saved to your account."],
                ["Use it at checkout", `Apply your code within ${campaign.offerValidDays} days — it's single use.`],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-4 border-t-2 border-gold/60 pt-4 sm:flex-col sm:gap-3 sm:pt-5">
                  <span className="font-heading text-3xl leading-none text-gold-foreground tabular-nums sm:text-4xl">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-foreground">{title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-10 rounded-md bg-oat px-5 py-5 text-oat-foreground sm:px-6">
              <h3 className="font-sans text-sm font-semibold tracking-[0.12em] uppercase">Offer terms</h3>
              <ul className="mt-3 grid gap-x-10 gap-y-2 text-sm leading-relaxed sm:grid-cols-2">
                {[
                  "The discount applies only to the product you win, in the sizes shown, while stock lasts.",
                  SALE_RULE[campaign.saleMode],
                  "One offer per order — it can’t be combined with another coupon.",
                  ...(campaign.minOrder ? [`Minimum order ${formatPrice(campaign.minOrder)}.`] : []),
                  ...(campaign.maxDiscount ? [`Maximum discount ${formatPrice(campaign.maxDiscount)}.`] : []),
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
