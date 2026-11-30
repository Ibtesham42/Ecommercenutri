import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Heart, MapPin, Package, ShoppingBag, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/storefront/empty-state";
import { MyHealthScoreCard } from "@/components/account/my-health-score";
import { claimQuizForCurrentUser } from "@/lib/actions/quiz";
import { getMyHealthScore } from "@/lib/queries/quiz";
import { OrderRow } from "@/components/account/order-row";
import { SpinOfferCard } from "@/components/account/spin-offer-card";

export const metadata: Metadata = { title: "My Account" };


export default async function AccountDashboardPage() {
  const sessionUser = await getCurrentUser();

  // Attach any pending anonymous quiz result (taken before signup) + grant the
  // welcome coupon; idempotent. Runs here since /account is the post-login landing page.
  await claimQuizForCurrentUser();

  const userId = sessionUser!.id;
  const [healthScore, orders, orderCount, savedCount, addressCount] = await Promise.all([
    getMyHealthScore(userId),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { items: true },
    }),
    prisma.order.count({ where: { userId } }),
    prisma.wishlistItem.count({ where: { userId } }),
    prisma.address.count({ where: { userId } }),
  ]);
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const shortcuts = [
    { href: "/account/orders", label: "Orders", icon: Package, note: orderCount ? plural(orderCount, "order", "orders") : "None yet", tone: "bg-brand-wash" },
    { href: "/account/wishlist", label: "Wishlist", icon: Heart, note: savedCount ? plural(savedCount, "saved", "saved") : "Nothing saved", tone: "bg-haldi-wash" },
    { href: "/account/addresses", label: "Addresses", icon: MapPin, note: addressCount ? plural(addressCount, "address", "addresses") : "Add one", tone: "bg-leaf-wash" },
    { href: "/account/profile", label: "Profile", icon: UserRound, note: "Your details", tone: "bg-oat" },
  ];

  return (
    <div className="space-y-12">
      {/* Shortcuts with the shopper's own counts — the dashboard's first job is
          getting them where they meant to go. */}
      <nav aria-label="Account shortcuts">
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {shortcuts.map(({ href, label, icon: Icon, note, tone }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "group flex h-full min-h-24 flex-col justify-between gap-3 rounded-xl p-4 outline-none transition-shadow hover:shadow-elev-2 focus-visible:ring-[3px] focus-visible:ring-ring/50 [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.98] motion-safe:transition-[box-shadow,transform] sm:p-5",
                  tone,
                )}
              >
                <Icon aria-hidden className="size-5 text-primary" strokeWidth={1.75} />
                <span>
                  <span className="flex items-center gap-1 font-heading text-[17px] font-medium text-foreground">
                    {label}
                    <ArrowRight aria-hidden className="size-3.5 opacity-60 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground tabular-nums">{note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <SpinOfferCard userId={sessionUser!.id} />
      {healthScore && <MyHealthScoreCard data={healthScore} />}

      <section aria-labelledby="recent-orders">
        <div className="mb-2 flex items-end justify-between gap-4">
          <h2 id="recent-orders" className="font-heading text-subheading font-medium">
            Recent orders
          </h2>
          {orders.length > 0 && (
            <Link
              href="/account/orders"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description="When you place an order, it will show up here."
            action={{ label: "Start shopping", href: "/products" }}
          />
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
