import Link from "next/link";
import { ArrowLeft, Leaf, ShieldCheck, Sprout } from "lucide-react";
import { KachniRule } from "@/components/storefront/mithila-fish";
import { Marigold } from "@/components/storefront/spin/spin-motifs";
import { Logo } from "@/components/storefront/logo";
import { ShopThemeVars } from "@/components/storefront/shop-theme-vars";
import { SurfaceScope } from "@/components/storefront/surface-scope";
import { getStoreSettings } from "@/lib/queries/settings";
import { getBrandPhoto } from "@/lib/queries/about";
import { BlurImage } from "@/components/storefront/blur-image";
import { MithilaBorder } from "@/components/storefront/about/mithila-border";
import { cn } from "@/lib/utils";

// The same promises the storefront trust strip makes — nothing invented here
// (preservative claims are made per product, never site-wide).
const PROMISES = [
  { icon: Leaf, label: "Freshly packed" },
  { icon: Sprout, label: "Thoughtfully processed" },
  { icon: ShieldCheck, label: "Secure payments via Razorpay" },
];

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Use the admin-configured website logo (Appearance settings) — never hardcoded.
  const [settings, photo] = await Promise.all([getStoreSettings(), getBrandPhoto()]);
  const logoProps = {
    logoUrl: settings.logo,
    name: settings.siteName,
    height: settings.logoHeight,
    mobileHeight: settings.logoHeightMobile,
    maxWidth: settings.logoMaxWidth,
  };
  const year = new Date().getFullYear();

  return (
    // Same design scope as the storefront, so sign-in doesn't switch palettes mid-journey.
    <div
      data-surface="shop"
      className="min-h-dvh overflow-x-clip bg-background lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <SurfaceScope />
      <ShopThemeVars settings={settings} />

      {/* Brand panel — desktop only; phones get straight to the form. Our own
          product photograph fills it (portrait, like the panel — nothing of
          the pack is lost), with the brand line set on an indigo fade. */}
      <aside className="sticky top-0 isolate hidden h-dvh flex-col justify-between overflow-hidden bg-surface-deep p-12 text-surface-deep-foreground lg:flex xl:p-16">
        {photo && (
          <>
            <BlurImage src={photo.src} alt="" fill priority sizes="42vw" className="-z-20 object-cover" />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--surface-deep)_0%,var(--surface-deep)_48%,color-mix(in_oklab,var(--surface-deep)_70%,transparent)_60%,transparent_78%,color-mix(in_oklab,var(--surface-deep)_45%,transparent)_100%)]"
            />
          </>
        )}
        <Logo {...logoProps} className="self-start text-2xl" accentClassName="text-gold" onDark />

        {/* Brand positioning in the homepage's own words, with the festive
            accents: a saffron eyebrow + marigold and the gold kachni rule. */}
        <div className={cn("max-w-md", photo && "mt-auto")}>
          <p className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] text-haldi uppercase">
            <Marigold className="size-6" />
            From the heart of Mithila
          </p>
          <p className="mt-6 font-heading text-[2.5rem] leading-[1.1] font-normal tracking-tight text-balance xl:text-[2.875rem]">
            Rooted in tradition. <em className="font-light italic">Made for today.</em>
          </p>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-surface-deep-foreground/75">
            Makhana, desi spices and everyday staples from Bihar and Mithila — thoughtfully
            prepared and carefully packed.
          </p>
          <KachniRule align="start" className="kachni-on-deep mt-9 max-w-[14rem]" />
        </div>

        <div className={cn(photo && "mt-10")}>
          <ul className="grid gap-3.5 border-t border-surface-deep-foreground/15 pt-7">
            {PROMISES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-surface-deep-foreground/80">
                <Icon className="size-4 text-haldi" strokeWidth={1.75} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-xs text-surface-deep-foreground/50">
            © {year} {settings.siteName}
          </p>
        </div>
      </aside>

      {/* Form column */}
      <div className="relative flex min-h-dvh flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
        {/* Phones: a thin Madhubani border along the top edge — heritage
            without a picture standing between the shopper and the form. */}
        <MithilaBorder id="auth-border" className="absolute inset-x-0 top-0 text-gold/60 lg:hidden" />
        <header className="flex h-12 items-center justify-between gap-4 lg:justify-end">
          <Logo {...logoProps} className="text-xl lg:hidden" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden />
            <span>
              Back<span className="max-sm:hidden"> to shop</span>
            </span>
          </Link>
        </header>

        <main className="flex flex-1 items-start justify-center pt-8 pb-10 sm:items-center sm:py-14">
          <div className="w-full max-w-[25rem]">
            {/* Phones/tablets don't get the brand panel — carry its line here. */}
            <p className="mb-6 flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-haldi-text uppercase lg:hidden">
              <Marigold className="size-5" />
              From the heart of Mithila
            </p>
            {children}
          </div>
        </main>

        <p className="text-center text-xs text-muted-foreground lg:hidden">
          © {year} {settings.siteName}
        </p>
      </div>
    </div>
  );
}
