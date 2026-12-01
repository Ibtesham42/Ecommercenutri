import { SiteHeader } from "@/components/storefront/site-header";
import { SurfaceScope } from "@/components/storefront/surface-scope";
import { ShopThemeVars } from "@/components/storefront/shop-theme-vars";
import { SiteFooter } from "@/components/storefront/site-footer";
import { AnnouncementBar } from "@/components/storefront/announcement-bar";
import { WhatsAppButton } from "@/components/storefront/whatsapp-button";
import { MobileBottomNav } from "@/components/storefront/mobile-bottom-nav";
import { UtilityBar } from "@/components/storefront/utility-bar";
import { getStoreSettings } from "@/lib/queries/settings";
import { getCategoryTree } from "@/lib/queries/catalog";
import { getGrowthSettings } from "@/lib/growth-settings";
import { getPwaSettings } from "@/lib/pwa-settings";
import { getCurrentUser } from "@/lib/auth";
import { getNotifications, getUnreadCount } from "@/lib/queries/notifications";
import { prisma } from "@/lib/prisma";
import { getSocialLinks } from "@/lib/queries/about-cms";
import { socialLabel } from "@/lib/social-links";
import type { BellNotification } from "@/components/account/notification-bell";
import type { CategoryNavNode } from "@/components/storefront/category-mega-menu";

/** Everything the shop chrome needs, fetched once per layout render. */
export async function getChromeData() {
  const [settings, growth, categoryTree, user, pwa, socialLinks] = await Promise.all([
    getStoreSettings(),
    getGrowthSettings(),
    getCategoryTree(),
    getCurrentUser(),
    getPwaSettings(),
    getSocialLinks(),
  ]);
  // Same enabled list the footer shows; WhatsApp has its own drawer row.
  const socials = socialLinks
    .filter((l) => l.platform !== "whatsapp")
    .map((l) => ({ id: l.id, platform: l.platform, label: socialLabel(l), url: l.url }));

  // Notification bell + wishlist tab count (signed-in users only).
  let notifications: BellNotification[] | undefined;
  let unreadCount = 0;
  let wishlistCount = 0;
  if (user?.id) {
    const [list, unread, saved] = await Promise.all([
      getNotifications(user.id),
      getUnreadCount(user.id),
      prisma.wishlistItem.count({ where: { userId: user.id } }).catch(() => 0),
    ]);
    wishlistCount = saved;
    notifications = list.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      link: n.link,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    }));
    unreadCount = unread;
  }

  return { settings, growth, categoryTree: toNavTree(categoryTree), user, notifications, unreadCount, wishlistCount, pwa, socials };
}

/** Nav shape with live counts. Categories (and subcategories) with no active
 *  products are left out of the menus until products are added. */
function toNavTree(tree: Awaited<ReturnType<typeof getCategoryTree>>): CategoryNavNode[] {
  return tree
    .map((c) => {
      const children = c.children
        .filter((child) => child._count.products > 0)
        .map((child) => ({ id: child.id, name: child.name, slug: child.slug, productCount: child._count.products }));
      const productCount = c._count.products + children.reduce((sum, child) => sum + child.productCount, 0);
      return { id: c.id, name: c.name, slug: c.slug, image: c.image, productCount, children };
    })
    .filter((c) => c.productCount > 0);
}

export type ChromeData = Awaited<ReturnType<typeof getChromeData>>;

/**
 * The customer-facing frame shared by the storefront and account layouts:
 * the editorial design scope (`data-surface="shop"`, mirrored onto <html> for
 * portals), admin theme colours, utility/announcement bars, header, footer,
 * WhatsApp and the mobile tab bar. Page-type extras (analytics trackers, PWA
 * prompt, welcome popup) are passed by the storefront layout as `extras`.
 */
export function StorefrontChrome({
  data: { settings, growth, categoryTree, user, notifications, unreadCount, wishlistCount, pwa, socials },
  extras,
  children,
}: {
  data: ChromeData;
  extras?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div data-surface="shop" className="flex min-h-dvh flex-col">
      <SurfaceScope />
      <ShopThemeVars settings={settings} />
      <UtilityBar
        offerText={growth.stickyBarEnabled ? growth.stickyText : null}
        freeShippingThreshold={settings.freeShippingThreshold}
        freeShippingEnabled={settings.freeShippingEnabled}
      />
      <AnnouncementBar
        active={settings.announcementActive}
        message={settings.announcement}
        link={settings.announcementLink}
      />
      <SiteHeader
        logoUrl={settings.logo}
        siteName={settings.siteName}
        logoHeight={settings.logoHeight}
        logoHeightMobile={settings.logoHeightMobile}
        logoMaxWidth={settings.logoMaxWidth}
        notifications={notifications}
        unreadCount={unreadCount}
        isLoggedIn={!!user}
        categories={categoryTree}
        freeShippingThreshold={settings.freeShippingThreshold}
        freeShippingEnabled={settings.freeShippingEnabled}
        installCopy={{ title: pwa.title, description: pwa.description }}
        whatsapp={settings.whatsapp}
        socials={socials}
      />
      {/* The footer (always rendered next) carries the phone bottom padding
          that clears the fixed tab bar — padding here too only doubled it
          into a blank band above the footer. */}
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {/* WhatsApp floats from lg only (quiet); phones/tablets reach it from the
          menu drawer and the footer. */}
      <div className="hidden lg:block">
        <WhatsAppButton number={settings.whatsapp} />
      </div>
      <MobileBottomNav isLoggedIn={!!user} wishlistCount={wishlistCount} />
      {extras}
    </div>
  );
}
