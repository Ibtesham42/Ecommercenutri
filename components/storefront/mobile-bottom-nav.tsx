"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Search, User, Heart, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { hasOwnBottomBar } from "@/lib/bottom-nav";
import { WISHLIST_CHANGE_EVENT } from "@/lib/wishlist-events";

// Same lazy-load + idle-prewarm pattern as `mobile-search-trigger.tsx` (the
// header's mobile search row) — opening search from either entry point reuses
// the one overlay chunk, so there's no extra bundle cost for this tab.
const SearchOverlay = dynamic(
  () => import("./search-overlay").then((m) => m.SearchOverlay),
  { ssr: false },
);

function prewarm() {
  import("./search-overlay").then((m) => m.preloadOverlayData()).catch(() => {});
}

type TabKey = "home" | "shop" | "search" | "wishlist" | "account";

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(base + "/");

// Catalog listings + product pages all belong to Shop.
const SHOP_ROUTES = ["/products", "/categories", "/new-arrivals", "/offers"];
const ACCOUNT_ROUTES = ["/account", "/login", "/register", "/forgot-password", "/reset-password", "/verify-email"];

/** Which tab the current route belongs to — the single source of truth for the
 *  active state (so refresh, direct URLs and back/forward are always right).
 *  Unrelated pages (about, blog, spin, …) light no tab. */
function tabForPath(pathname: string): TabKey | null {
  if (pathname === "/") return "home";
  if (under(pathname, "/search")) return "search";
  if (under(pathname, "/account/wishlist")) return "wishlist";
  if (SHOP_ROUTES.some((r) => under(pathname, r))) return "shop";
  if (ACCOUNT_ROUTES.some((r) => under(pathname, r))) return "account";
  return null;
}

/**
 * Sticky bottom tab bar — mobile only (`md:hidden`). Home/Shop/Search/
 * Wishlist/Account (Cart lives in the header). Rice-paper surface; the active
 * tab gets an indigo capsule behind its icon (haldi icon) and an indigo label,
 * inactive tabs stay calm muted ink.
 *
 * Hidden on product-detail, cart and checkout pages, which render their own
 * sticky action bar at the same screen edge (they would otherwise overlap).
 */
export function MobileBottomNav({
  isLoggedIn = false,
  wishlistCount = 0,
}: {
  isLoggedIn?: boolean;
  /** Saved products (signed-in shoppers) — badges the Wishlist tab when > 0. */
  wishlistCount?: number;
}) {
  const pathname = usePathname();
  // Server count, then kept live by saves made on the page (absolute counts).
  const [saved, setSaved] = useState(wishlistCount);
  const [seenCount, setSeenCount] = useState(wishlistCount);
  if (seenCount !== wishlistCount) {
    setSeenCount(wishlistCount);
    setSaved(wishlistCount);
  }
  useEffect(() => {
    const onChange = (e: Event) => setSaved((e as CustomEvent<number>).detail);
    window.addEventListener(WISHLIST_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(WISHLIST_CHANGE_EVENT, onChange);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  // Optimistic selection: lights the tapped tab at once instead of waiting for
  // the next route to render. Always yields to the real route once it changes.
  const [pending, setPending] = useState<{ tab: TabKey; from: string } | null>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);

  // Any route change (tab tap landing, back/forward, in-page link) ends the
  // optimistic state — otherwise going Back to the page it was tapped on would
  // re-light the tapped tab. Reset during render (React's "adjust state on prop
  // change" pattern), so no stale frame is painted.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setPending(null);
  }

  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(prewarm);
    else setTimeout(prewarm, 1500);
  }, []);

  // A navigation that never lands (offline, aborted) must not leave a stale tab lit.
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setPending(null), 8000);
    return () => clearTimeout(t);
  }, [pending]);

  if (hasOwnBottomBar(pathname)) return null;

  const routeTab = tabForPath(pathname);
  const pendingTab = pending && pending.from === pathname ? pending.tab : null;
  const active: TabKey | null = searchOpen ? "search" : (pendingTab ?? routeTab);

  const select = (tab: TabKey) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (tab !== routeTab) setPending({ tab, from: pathname });
  };

  return (
    <>
      <nav
        aria-label="Primary"
        // Pinned to the bottom of the viewport. IMPORTANT: no `transform` here —
        // on iOS Safari a transform (even translateZ(0)) on a position:fixed
        // element makes it scroll with the page instead of staying pinned. Solid
        // background (no backdrop-blur) avoids scroll repaint jitter; safe-area
        // padding fills the iPhone home-indicator gap so there's no white gap.
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background shadow-[0_-6px_18px_-10px_oklch(0.25_0.06_268/0.18)] md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        data-heat="bottom-nav"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-stretch px-1">
          <Tab href="/" label="Home" icon={Home} active={active === "home"} current={routeTab === "home"} onClick={select("home")} />
          <Tab href="/products" label="Shop" icon={ShoppingBag} active={active === "shop"} current={routeTab === "shop"} onClick={select("shop")} />

          <button
            ref={searchTriggerRef}
            type="button"
            onClick={() => setSearchOpen(true)}
            onPointerDown={prewarm}
            aria-label="Open search"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            className={tabClass(active === "search")}
          >
            <TabBody label="Search" icon={Search} active={active === "search"} />
          </button>

          <Tab
            href="/account/wishlist"
            label="Wishlist"
            icon={Heart}
            badge={isLoggedIn ? saved : 0}
            active={active === "wishlist"}
            current={routeTab === "wishlist"}
            onClick={select("wishlist")}
          />
          <Tab
            href={isLoggedIn ? "/account" : "/login"}
            label="Account"
            icon={User}
            active={active === "account"}
            current={routeTab === "account"}
            onClick={select("account")}
          />
        </div>
      </nav>

      {searchOpen && (
        <SearchOverlay
          onClose={() => {
            setSearchOpen(false);
            searchTriggerRef.current?.focus();
          }}
        />
      )}
    </>
  );
}

function tabClass(active: boolean) {
  return cn(
    "group relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
    "[-webkit-tap-highlight-color:transparent]",
    active ? "text-primary" : "text-muted-foreground",
  );
}

/** Icon in a fixed 56×32 slot (capsule fades/grows in behind it, so nothing
 *  moves) + a label whose weight change can't shift layout (fixed line box). */
function TabBody({
  label,
  icon: Icon,
  active,
  badge = 0,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  badge?: number;
}) {
  return (
    <>
      <span className="relative flex h-8 w-14 items-center justify-center">
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full transition-[background-color,transform,opacity] duration-200 ease-out motion-reduce:transition-none",
            active
              ? "scale-100 bg-primary opacity-100"
              : "scale-75 bg-accent opacity-0 group-hover:scale-100 group-hover:opacity-100",
          )}
        />
        <Icon
          aria-hidden
          strokeWidth={active ? 2 : 1.6}
          className={cn(
            "relative size-[21px] transition-colors duration-200 motion-reduce:transition-none",
            active ? "text-haldi dark:text-primary-foreground" : "group-hover:text-foreground",
          )}
        />
        {badge > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 left-[calc(50%+0.25rem)] grid h-[18px] min-w-[18px] place-items-center rounded-full bg-haldi px-1 text-[10px] leading-none font-bold tabular-nums text-haldi-foreground ring-2 ring-background"
          >
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      <span
        className={cn(
          "h-3.5 max-w-full truncate px-0.5 text-[11px] leading-[14px] tracking-[0.01em] transition-colors duration-200 motion-reduce:transition-none",
          active ? "font-semibold" : "font-medium group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </>
  );
}

function Tab({
  href,
  label,
  icon,
  badge = 0,
  active,
  current,
  onClick,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  active: boolean;
  current: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      aria-label={badge > 0 ? `${label}, ${badge} saved` : undefined}
      onClick={onClick}
      className={tabClass(active)}
    >
      <TabBody label={label} icon={icon} active={active} badge={badge} />
    </Link>
  );
}
