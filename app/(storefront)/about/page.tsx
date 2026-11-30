import type { Metadata } from "next";
import { buildMetadata, breadcrumbSchema, organizationSchema, jsonLd } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { AboutView } from "@/components/storefront/about/about-view";
import { getAboutStory } from "@/lib/queries/about";
import { getPublishedAbout, getSocialLinks } from "@/lib/queries/about-cms";
import { getStoreSettings } from "@/lib/queries/settings";
import { getWishlistProductIds } from "@/lib/queries/wishlist";

export const metadata: Metadata = buildMetadata({
  title: "Our story",
  description:
    "Nutriyet is an Indian food brand with roots in Bihar and Mithila — traditional makhana, desi spices " +
    "and everyday staples, thoughtfully prepared, honestly labelled and delivered across India.",
  path: "/about",
});

// Content is managed in Admin → About page (published version only; drafts
// render at /about/preview for admins). Copy defaults are the brand's own
// wording — no invented history, people, certifications or health claims.
export default async function AboutPage() {
  const [content, story, socials, settings, wishlistIds] = await Promise.all([
    getPublishedAbout(),
    getAboutStory(),
    getSocialLinks(),
    getStoreSettings(),
    getWishlistProductIds(),
  ]);
  const profiles = socials.filter((s) => s.platform !== "whatsapp").map((s) => s.url);
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${siteConfig.name}`,
    url: new URL("/about", siteConfig.url).toString(),
    mainEntity: organizationSchema(profiles),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(aboutSchema)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Our story", path: "/about" },
          ]),
        )}
      />
      <AboutView content={content} story={story} socials={socials} wishlistIds={wishlistIds} address={settings.address} />
    </>
  );
}
