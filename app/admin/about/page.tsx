import { PageHeader } from "@/components/admin/page-header";
import { AboutEditor } from "@/components/admin/about/about-editor";
import { guardSection } from "@/lib/admin-guard";
import { isConfigured } from "@/lib/env";
import { getAboutDocument, getSocialLinksForAdmin } from "@/lib/queries/about-cms";

export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  await guardSection("appearance");
  const [doc, social] = await Promise.all([getAboutDocument(), getSocialLinksForAdmin()]);
  return (
    <>
      <PageHeader
        title="About page"
        description="Your brand story, founder message, team, photos and social links. Save a draft, preview it, then publish."
      />
      <AboutEditor
        initial={doc.draftContent}
        publishedAt={doc.publishedAt}
        draftSavedAt={doc.draftSavedAt}
        hasUnpublished={doc.hasUnpublished}
        socialLinks={social.links}
        socialSaved={social.saved}
        cloudinaryReady={isConfigured.cloudinary()}
      />
    </>
  );
}
