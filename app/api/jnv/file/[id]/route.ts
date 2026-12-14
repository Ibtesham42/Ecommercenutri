import { getJnvResourceById } from "@/lib/queries/jnv";
import { signedDownloadUrl } from "@/lib/cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public (the student portal has no login) open/download link for a JNV
 * resource. Redirects to a short-lived signed Cloudinary URL, so file bytes
 * never pass through this function. Only files listed in the portal can be
 * reached: the caller supplies a resource id, never a URL.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

  let resource: Awaited<ReturnType<typeof getJnvResourceById>>;
  try {
    resource = await getJnvResourceById(id);
  } catch (err) {
    console.error("[jnv] file lookup failed:", err);
    return new Response("This file couldn't be opened right now. Please try again.", { status: 503, headers });
  }
  if (!resource) return new Response("File not found.", { status: 404, headers });

  const attachment = new URL(req.url).searchParams.get("download") === "1";
  const location = signedDownloadUrl(resource.fileUrl, { attachment }) ?? resource.fileUrl;
  return new Response(null, { status: 302, headers: { ...headers, Location: location } });
}
