import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { AboutView } from "@/components/storefront/about/about-view";
import { requirePermission } from "@/lib/auth";
import { getAboutStory } from "@/lib/queries/about";
import { getAboutDocument, getSocialLinks } from "@/lib/queries/about-cms";
import { getStoreSettings } from "@/lib/queries/settings";

export const metadata: Metadata = { title: "About page preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Admin-only preview of the About page DRAFT (placeholders visible). Anyone else gets a 404. */
export default async function AboutPreviewPage() {
  try {
    await requirePermission("appearance");
  } catch {
    notFound();
  }
  const [doc, story, socials, settings] = await Promise.all([
    getAboutDocument(),
    getAboutStory(),
    getSocialLinks(),
    getStoreSettings(),
  ]);

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-haldi/60 bg-haldi text-haldi-foreground">
        <div className="shop-container flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <Eye className="size-4" aria-hidden />
            {doc.hasUnpublished ? "Preview — unpublished changes. Placeholders are only visible here." : "Preview — matches the live page. Placeholders are only visible here."}
          </p>
          <Link href="/admin/about" className="inline-flex min-h-9 items-center font-semibold underline underline-offset-4">
            Back to editor
          </Link>
        </div>
      </div>
      <AboutView content={doc.draftContent} story={story} socials={socials} address={settings.address} preview />
    </>
  );
}
