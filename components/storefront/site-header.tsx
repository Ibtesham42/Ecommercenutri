"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CategoryMegaMenu,
  navLinkClass,
  type CategoryNavNode,
} from "@/components/storefront/category-mega-menu";
import { MobileMenuDrawer, type DrawerSocialLink } from "@/components/storefront/mobile-menu-drawer";
import { Logo } from "@/components/storefront/logo";
import { CartIcon } from "@/components/storefront/cart-icon";
import { SearchBox } from "@/components/storefront/search-box";
import { MobileSearchTrigger } from "@/components/storefront/mobile-search-trigger";
import { NotificationBell, type BellNotification } from "@/components/account/notification-bell";
import { SigninSpotlight } from "@/components/storefront/onboarding/signin-spotlight";
import { useInstallApp, type InstallCopy } from "@/components/storefront/install-app";
import { PWA_DEFAULTS } from "@/lib/pwa-config";
import { hasOwnBottomBar } from "@/lib/bottom-nav";

/** Inline nav after "Shop" (tablet + desktop). Collections join from xl. */
const PRIMARY_NAV = [
  { title: "Our picks", href: "/products?sort=best-sellers", from: "xl" },
  { title: "New arrivals", href: "/new-arrivals", from: "xl" },
  { title: "Our Story", href: "/about" },
  { title: "Journal", href: "/blog" },
  { title: "Bulk & B2B", href: "/b2b" },
] as const;

/** Quiet 44px icon button used across the header. */
const iconBtn =
  "relative grid size-11 shrink-0 place-items-center text-foreground/85 transition-colors hover:text-foreground [&_svg]:size-[21px]";

export function SiteHeader({
  logoUrl,
  siteName,
  logoHeight,
  logoHeightMobile,
  logoMaxWidth,
  notifications,
  unreadCount = 0,
  isLoggedIn = false,
  categories = [],
  freeShippingThreshold,
  freeShippingEnabled = true,
  installCopy = PWA_DEFAULTS,
  whatsapp,
  socials,
}: {
  logoUrl?: string | null;
  siteName?: string;
  logoHeight?: number | null;
  logoHeightMobile?: number | null;
  logoMaxWidth?: number | null;
  notifications?: BellNotification[];
  unreadCount?: number;
  isLoggedIn?: boolean;
  categories?: CategoryNavNode[];
  /** Paise — StoreSetting.freeShippingThreshold, passed through to DeliverTo. */
  freeShippingThreshold?: number | null;
  freeShippingEnabled?: boolean;
  /** Heading + intro of the Install App instructions (admin-editable). */
  installCopy?: InstallCopy;
  /** Store WhatsApp number — drawer support link. */
  whatsapp?: string | null;
  /** Enabled social profiles (Admin → About → Social links), WhatsApp excluded. */
  socials?: DrawerSocialLink[];
}) {
  const install = useInstallApp(installCopy);
  const showInstall = !install.state.standalone;
  const pathname = usePathname();
  // Query-bearing links share a path with their base link, so they're never
  // path-highlighted (useSearchParams would deopt this layout-mounted header).
  const isActiveNav = (href: string) => {
    if (href.includes("?")) return false;
    return pathname === href || pathname.startsWith(href + "/");
  };
  const shopActive = pathname.startsWith("/products") || pathname.startsWith("/categories");
  const logoSize = { height: logoHeight, mobileHeight: logoHeightMobile, maxWidth: logoMaxWidth };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      {/* ----------------------------------------------------------- phone -- */}
      {/* Menu · centred logo · cart. Search lives in the bottom tab bar; where
          that bar steps aside (product, cart, checkout) search joins the cart. */}
      <div className="grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-1.5 min-[375px]:px-2 md:hidden">
        <div className="flex items-center">
          <MobileMenuDrawer
            triggerClassName={iconBtn}
            logo={
              <Logo
                logoUrl={logoUrl}
                name={siteName}
                className="min-h-11 min-w-0 gap-2 text-xl font-medium [&_img]:max-h-8"
                {...logoSize}
              />
            }
            isLoggedIn={isLoggedIn}
            categories={categories}
            isActive={isActiveNav}
            freeShippingThreshold={freeShippingThreshold}
            freeShippingEnabled={freeShippingEnabled}
            whatsapp={whatsapp}
            socials={socials}
            showInstall={showInstall}
            onInstall={() => void install.start()}
          />
        </div>

        <Logo
          logoUrl={logoUrl}
          name={siteName}
          // Cap the admin logo height inside the 56px row so mark + wordmark
          // always fit between the side columns.
          className="min-h-11 min-w-0 justify-self-center gap-2 text-[1.3125rem] font-medium [&_img]:max-h-[34px]"
          wordmarkClassName="hidden min-[340px]:inline"
          {...logoSize}
        />

        <div className="flex items-center justify-end">
          {hasOwnBottomBar(pathname) && <MobileSearchTrigger variant="icon" className={iconBtn} />}
          <Link href="/cart" className={iconBtn} aria-label="Cart">
            <CartIcon />
          </Link>
        </div>
      </div>

      {/* ------------------------------------------------ tablet + desktop -- */}
      <div className="shop-container hidden h-16 items-center gap-6 md:flex lg:h-[4.75rem] lg:gap-8 xl:gap-10">
        <Logo
          logoUrl={logoUrl}
          name={siteName}
          className="shrink-0 gap-2.5 text-[1.375rem] font-medium lg:text-[1.625rem] [&_img]:max-h-[38px] lg:[&_img]:max-h-[42px]"
          {...logoSize}
        />

        <nav
          aria-label="Primary"
          data-heat="header-nav"
          className="flex min-w-0 items-center gap-5 lg:flex-1 lg:justify-center lg:gap-7 xl:gap-8"
        >
          <CategoryMegaMenu categories={categories} active={shopActive} />
          {categories.length === 0 && (
            <Link href="/products" className={navLinkClass(shopActive)}>
              Shop
            </Link>
          )}
          {PRIMARY_NAV.map((item) => {
            const active = isActiveNav(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(navLinkClass(active), "from" in item && "hidden xl:inline-flex")}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center lg:ml-0">
          <div className="mr-2 hidden w-52 lg:block xl:w-64 2xl:w-72" data-heat="search-bar">
            <SearchBox
              placeholder="Search products"
              inputClassName="h-10 rounded-[2px] border-[color:var(--input)] bg-transparent pl-10 pr-9 text-sm shadow-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:shadow-none focus-visible:ring-0"
            />
          </div>
          <div className="lg:hidden" data-heat="search-bar">
            <MobileSearchTrigger variant="icon" className={iconBtn} />
          </div>
          {isLoggedIn ? (
            <Link href="/account" className={iconBtn} aria-label="Account">
              <User strokeWidth={1.5} />
            </Link>
          ) : (
            <SigninSpotlight>
              <Link href="/login" className={iconBtn} aria-label="Sign in">
                <User strokeWidth={1.5} />
              </Link>
            </SigninSpotlight>
          )}
          <Link href="/account/wishlist" className={iconBtn} aria-label="Wishlist">
            <Heart strokeWidth={1.5} />
          </Link>
          {notifications && <NotificationBell initialUnread={unreadCount} items={notifications} />}
          <Link href="/cart" className={cn(iconBtn, "-mr-2.5")} aria-label="Cart">
            <CartIcon />
          </Link>
        </div>
      </div>
      {/* Outside the drawer: closing the sheet must not unmount it. */}
      {install.dialog}
    </header>
  );
}
