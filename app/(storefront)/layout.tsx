import { StorefrontChrome, getChromeData } from "@/components/storefront/storefront-chrome";
import { AffiliateTracker } from "@/components/storefront/affiliate-tracker";
import { VisitTracker } from "@/components/storefront/visit-tracker";
import { JourneyTracker } from "@/components/storefront/journey-tracker";
import { EngagementTracker } from "@/components/storefront/engagement-tracker";
import { PwaInstallPrompt } from "@/components/storefront/pwa-install-prompt";
import { WelcomePopup } from "@/components/storefront/growth/welcome-popup";
import { MarketingTags } from "@/components/storefront/marketing-tags";
import { ConsentGate } from "@/components/storefront/consent-gate";
import { getSeoSettings } from "@/lib/seo-settings";
import { validTagIds } from "@/lib/tracking";
import { env, isConfigured } from "@/lib/env";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chrome, seoSettings] = await Promise.all([getChromeData(), getSeoSettings()]);
  const seo = validTagIds(seoSettings);
  const { growth, user, settings } = chrome;
  const analyticsAvailable = Boolean(seo.gaId || seo.gtmId);
  const marketingAvailable = Boolean(seo.metaPixelId);

  return (
    <StorefrontChrome
      data={chrome}
      extras={
        <>
          <AffiliateTracker />
          <VisitTracker />
          <JourneyTracker />
          <EngagementTracker />
          <PwaInstallPrompt
            vapidPublicKey={isConfigured.webPush() ? env.vapidPublicKey : ""}
            signedIn={!!user}
          />
          {growth.welcomePopupEnabled && (
            <WelcomePopup
              isLoggedIn={!!user}
              title={growth.popupTitle}
              subtitle={growth.popupSubtitle}
              freeShippingThreshold={settings.freeShippingEnabled ? settings.freeShippingThreshold : null}
            />
          )}
          {/* Third-party measurement: nothing loads before explicit consent. */}
          <MarketingTags gaId={seo.gaId} gtmId={seo.gtmId} metaPixelId={seo.metaPixelId} />
          <ConsentGate analyticsAvailable={analyticsAvailable} marketingAvailable={marketingAvailable} />
        </>
      }
    >
      {children}
    </StorefrontChrome>
  );
}
