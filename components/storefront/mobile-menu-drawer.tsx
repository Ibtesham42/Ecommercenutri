"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Download,
  Heart,
  LifeBuoy,
  Menu,
  MessageCircle,
  Package,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CategoryThumb, type CategoryNavNode } from "@/components/storefront/category-mega-menu";
import { MithilaFish, MithilaLotus } from "@/components/storefront/mithila-fish";
import { SocialIcon } from "@/components/storefront/social-icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { DeliverTo } from "@/components/storefront/deliver-to";
import { siteConfig } from "@/config/site";
import type { SocialPlatform } from "@/lib/social-links";

/** A social profile as the drawer shows it (label already resolved on the server). */
export type DrawerSocialLink = { id: string; platform: SocialPlatform; label: string; url: string };

const DRAWER_COLLECTIONS = [
  { title: "Our picks", href: "/products?sort=best-sellers" },
  { title: "New arrivals", href: "/new-arrivals" },
] as const;

const DRAWER_DISCOVER = [
  { title: "Our Story", href: "/about" },
  { title: "Journal", href: "/blog" },
  { title: "Bulk & B2B enquiries", href: "/b2b" },
] as const;

/** 44px row inside the rounded list groups. */
const rowClass =
  "flex min-h-12 w-full items-center gap-3 px-3.5 text-left text-[15px] text-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const groupClass = "mt-2.5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";
const sectionClass = "px-[18px] pt-5 motion-safe:animate-fade-up";

/**
 * The phone navigation drawer ("Heritage Premium"). Same destinations, order
 * and auth states as before; only presentation changed. Radix Dialog keeps the
 * focus trap, Escape / outside-tap close and focus return to the trigger.
 * Content mounts only while open, so the cards cost nothing until then.
 */
export function MobileMenuDrawer({
  logo,
  isLoggedIn,
  categories,
  isActive,
  freeShippingThreshold,
  freeShippingEnabled,
  whatsapp,
  socials = [],
  showInstall,
  onInstall,
  triggerClassName,
}: {
  /** The header logo (a link home); rendered inside a close-on-click wrapper. */
  logo: React.ReactNode;
  isLoggedIn: boolean;
  categories: CategoryNavNode[];
  isActive: (href: string) => boolean;
  freeShippingThreshold?: number | null;
  freeShippingEnabled: boolean;
  whatsapp?: string | null;
  socials?: DrawerSocialLink[];
  showInstall: boolean;
  onInstall: () => void;
  triggerClassName: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const waDigits = whatsapp?.replace(/[^\d]/g, "");
  const accountHref = isLoggedIn ? "/account" : "/login";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" className={triggerClassName} aria-label="Open menu">
          <Menu strokeWidth={1.5} />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        aria-describedby={undefined}
        className="w-[min(88vw,24rem)] gap-0 border-r-0 bg-background p-0 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] data-[side=left]:w-[min(88vw,24rem)]"
      >
        {/* Fixed header: logo + close. Only the body below scrolls. */}
        <SheetHeader className="flex-none gap-0 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex h-16 items-center justify-between gap-2 pl-[18px] pr-2">
            {/* Logo is a plain link (no forwarded props): close on the bubbling click. */}
            <div className="min-w-0" onClick={close}>
              {logo}
            </div>
            <SheetClose asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="grid size-11 shrink-0 place-items-center rounded-full text-foreground/85 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" strokeWidth={1.6} aria-hidden />
              </button>
            </SheetClose>
          </div>
          <div aria-hidden className="mx-[18px] border-t-[3px] border-double border-gold/60" />
        </SheetHeader>

        <nav
          aria-label="Menu"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          {/* Welcome */}
          <div className="flex items-center gap-3 px-[18px] pt-5 motion-safe:animate-fade-up">
            <div className="min-w-0 flex-1">
              <p className="font-heading text-[1.3125rem] leading-tight tracking-[-0.01em] text-foreground">
                {isLoggedIn ? "Welcome back." : "Namaste."}
              </p>
              <p className="mt-1 text-[13.5px] leading-snug text-muted-foreground">
                Makhana, spices and wellness powders for everyday eating.
              </p>
            </div>
            <MithilaLotus className="size-11 shrink-0" />
          </div>

          {/* Shop */}
          {categories.length > 0 && (
            <section aria-labelledby="drawer-shop" className={cn(sectionClass, "fade-delay-1")}>
              <p className="eyebrow flex items-center gap-2.5">
                <MithilaFish />
                Shop
              </p>
              <h2 id="drawer-shop" className="mt-1.5 font-heading text-[1.1875rem] text-foreground">
                Shop by category
              </h2>
              <ul className="mt-3 grid gap-1.5">
                {categories.map((category) => {
                  const href = `/categories/${category.slug}`;
                  const active = isActive(href);
                  return (
                    <li key={category.id}>
                      <Link
                        href={href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[60px] items-center gap-3 rounded-xl border bg-card py-1.5 pl-1.5 pr-3 shadow-elev-1 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                          active ? "border-primary/40" : "border-border/70",
                        )}
                      >
                        <CategoryThumb
                          name={category.name}
                          image={category.image}
                          className="size-12 rounded-[10px] bg-sage dark:bg-white dark:[&_img]:mix-blend-normal"
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block font-heading text-[15.5px] leading-snug",
                              active ? "text-primary" : "text-foreground",
                            )}
                          >
                            {category.name}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {category.productCount} {category.productCount === 1 ? "product" : "products"}
                          </span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                      </Link>
                      {category.children.length > 0 && (
                        <ul aria-label={`${category.name} subcategories`} className="flex flex-wrap gap-1.5 px-1 pb-1 pt-2">
                          {category.children.map((child) => {
                            const childHref = `/categories/${child.slug}`;
                            const childActive = isActive(childHref);
                            return (
                              <li key={child.id}>
                                <Link
                                  href={childHref}
                                  onClick={close}
                                  aria-current={childActive ? "page" : undefined}
                                  className={cn(
                                    "inline-flex min-h-11 items-center rounded-full border px-3.5 text-[13.5px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                                    childActive
                                      ? "border-primary/40 font-semibold text-primary"
                                      : "border-border bg-card text-foreground/85 hover:text-foreground",
                                  )}
                                >
                                  {child.name}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/products"
                onClick={close}
                className="mt-2.5 flex min-h-[46px] items-center justify-between rounded-lg border border-primary px-3.5 text-[15px] font-semibold text-primary outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                All products <ArrowRight className="size-4" aria-hidden />
              </Link>
            </section>
          )}

          {/* Collections — Our picks · New arrivals · Offers (same order as before) */}
          <section aria-labelledby="drawer-collections" className={cn(sectionClass, "fade-delay-2")}>
            <p id="drawer-collections" className="eyebrow">
              Collections
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {DRAWER_COLLECTIONS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full px-4 text-[14.5px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                        active ? "bg-primary text-primary-foreground" : "bg-sage text-sage-deep hover:bg-sage/70",
                      )}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/offers"
              onClick={close}
              aria-current={isActive("/offers") ? "page" : undefined}
              className="relative mt-2.5 block overflow-hidden rounded-xl border border-haldi/45 bg-haldi-wash py-3.5 pl-4 pr-16 outline-none before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-haldi focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="block font-heading text-[1.125rem] text-foreground">Offers</span>
              <span className="mt-0.5 block text-[13.5px] text-muted-foreground">
                See current coupon codes and savings
              </span>
              <MithilaLotus className="absolute bottom-2.5 right-3 size-12 text-haldi-text opacity-50" />
            </Link>
          </section>

          {/* Discover */}
          <section aria-labelledby="drawer-discover" className={cn(sectionClass, "fade-delay-3")}>
            <p id="drawer-discover" className="eyebrow">
              Discover
            </p>
            <ul className={groupClass}>
              {DRAWER_DISCOVER.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(rowClass, active && "font-semibold text-primary")}
                    >
                      <span className="flex-1">{item.title}</span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Account & help — same items, same order as before */}
          <section aria-labelledby="drawer-help" className={cn(sectionClass, "fade-delay-4")}>
            <p id="drawer-help" className="eyebrow">
              Account &amp; help
            </p>
            <ul className={groupClass}>
              <li>
                <DrawerAction href={accountHref} onClick={close} icon={User}>
                  {isLoggedIn ? "My account" : "Sign in or create account"}
                </DrawerAction>
              </li>
              <li>
                <DrawerAction href="/account/wishlist" onClick={close} icon={Heart}>
                  Wishlist
                </DrawerAction>
              </li>
              <li>
                <DrawerAction href="/track" onClick={close} icon={Package}>
                  Track an order
                </DrawerAction>
              </li>
              <li>
                <DrawerAction href="/support" onClick={close} icon={LifeBuoy}>
                  Help &amp; support
                </DrawerAction>
              </li>
              {waDigits && (
                <li>
                  <a
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi ${siteConfig.name}, I have a question.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                  >
                    <ActionIcon icon={MessageCircle} />
                    WhatsApp support
                  </a>
                </li>
              )}
              <li>
                <DrawerAction href="/assistant" onClick={close} icon={Sparkles}>
                  Ask Nutriyet AI
                </DrawerAction>
              </li>
              {showInstall && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onInstall();
                    }}
                    className={rowClass}
                  >
                    <ActionIcon icon={Download} />
                    Install the app
                  </button>
                </li>
              )}
            </ul>
          </section>

          {/* Footer: delivery location, theme, social, sign-off */}
          <div className="mx-[18px] mt-6 border-t border-border pt-2 motion-safe:animate-fade-up fade-delay-5">
            <div className="flex items-center justify-between gap-2">
              <DeliverTo
                className="min-h-11 min-w-0 px-0 py-0 text-sm hover:bg-transparent"
                freeShippingThreshold={freeShippingThreshold}
                freeShippingEnabled={freeShippingEnabled}
              />
              <ThemeToggle className="size-11 rounded-full" />
            </div>
            {socials.length > 0 && (
              <ul aria-label="Follow us" className="mt-2 flex flex-wrap gap-2">
                {socials.map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${l.label} (opens in a new tab)`}
                      className="grid size-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <SocialIcon platform={l.platform} className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 flex items-center gap-2.5 font-heading text-[13.5px] italic text-muted-foreground">
              <MithilaFish />
              From the heart of Mithila
            </p>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>;

function ActionIcon({ icon: Icon }: { icon: IconType }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-sage text-sage-deep">
      <Icon className="size-4" strokeWidth={1.7} />
    </span>
  );
}

function DrawerAction({
  href,
  onClick,
  icon,
  children,
}: {
  href: string;
  onClick: () => void;
  icon: IconType;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} onClick={onClick} className={rowClass}>
      <ActionIcon icon={icon} />
      {children}
    </Link>
  );
}
