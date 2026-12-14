import { v2 as cloudinary } from "cloudinary";
import { env, isConfigured } from "@/lib/env";

export const cloudinaryEnabled = isConfigured.cloudinary();

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

export { cloudinary };

/**
 * Upload an image (data URI, base64, or remote URL) and return its secure URL.
 * Without Cloudinary configured, the input is assumed to already be a usable
 * URL and returned as-is.
 */
export async function uploadImage(
  file: string,
  folder = "nutriyet",
): Promise<string> {
  if (!cloudinaryEnabled) return file;
  const result = await cloudinary.uploader.upload(file, {
    folder,
    resource_type: "auto",
  });
  return result.secure_url;
}

/** Keep folders to a safe, predictable set under the nutriyet namespace. */
export function safeFolder(folder?: string | null): string {
  const cleaned = (folder ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, "")
    .replace(/^\/+|\/+$/g, "");
  return cleaned ? `nutriyet/${cleaned}` : "nutriyet";
}

export type SignedUpload = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
};

/**
 * Build a signed payload for a direct browser→Cloudinary upload. The file bytes
 * go straight from the client to Cloudinary and never pass through our serverless
 * function, so large media (hero/banner videos) isn't capped by Vercel's ~4.5 MB
 * request-body limit or the function execution timeout. The signature covers the
 * folder + timestamp (+ any `extra` params, e.g. `allowed_formats` for a public,
 * unauthenticated upload endpoint) — those extra params must be resent verbatim
 * as form fields, since Cloudinary re-derives the signature from exactly what it
 * receives. The endpoint that calls this is normally admin-gated; where it isn't
 * (e.g. the B2B card upload), pass `allowed_formats` so Cloudinary itself rejects
 * disallowed file types before accepting bytes.
 */
export function signUpload<T extends Record<string, string> = Record<string, never>>(
  folder: string,
  extra?: T,
): (SignedUpload & T) | null {
  if (!cloudinaryEnabled) return null;
  const timestamp = Math.round(Date.now() / 1000);
  const params = { folder, timestamp, ...extra };
  const signature = cloudinary.utils.api_sign_request(params, env.cloudinaryApiSecret);
  return {
    cloudName: env.cloudinaryCloudName,
    apiKey: env.cloudinaryApiKey,
    timestamp,
    signature,
    folder,
    ...extra,
  } as SignedUpload & T;
}

/** Signed into customer photo uploads so Cloudinary rejects non-image files. */
export const CUSTOMER_IMAGE_FORMATS = "jpg,jpeg,png,webp,gif,heic,heif,avif";

export async function deleteImage(publicId: string): Promise<void> {
  if (!cloudinaryEnabled) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    /* ignore */
  }
}

/**
 * True only for a same-account Cloudinary delivery URL (https, host
 * `res.cloudinary.com`, our cloud name). Any server-side code that `fetch()`es
 * an admin-supplied `fileUrl` (e.g. PDF text extraction)
 * MUST check this first — `fileUrl` is Zod-validated only as "a URL" at the
 * DB boundary (`lib/validations/jnv.ts`), so without this guard a malicious
 * or compromised admin account could point the server at an arbitrary
 * internal address (SSRF) that then fires on every public, unauthenticated
 * student page view.
 */
export function isTrustedCloudinaryUrl(url: string): boolean {
  if (!cloudinaryEnabled) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.startsWith(`/${env.cloudinaryCloudName}/`)
    );
  } catch {
    return false;
  }
}

/** Long enough for a PDF viewer to keep range-requesting pages during a lesson. */
const SIGNED_DOWNLOAD_TTL_SECONDS = 2 * 60 * 60;

/**
 * Short-lived signed link to the ORIGINAL file behind one of our delivery URLs,
 * served by Cloudinary's authenticated download API. Unlike the public CDN URL
 * (even a signed one), it also works for PDF/ZIP files while the account's
 * "Restricted media types" setting blocks them. Returns null for anything that
 * isn't an untransformed upload in our own `nutriyet/` namespace.
 */
export function signedDownloadUrl(url: string, opts: { attachment?: boolean } = {}): string | null {
  if (!isTrustedCloudinaryUrl(url)) return null;
  const m = new URL(url).pathname.match(/^\/[^/]+\/(image|video|raw)\/upload\/(?:v\d+\/)?(nutriyet\/.+)$/);
  if (!m) return null;
  const [, resourceType, encodedPath] = m;
  let path: string;
  try {
    path = decodeURIComponent(encodedPath);
  } catch {
    return null;
  }
  // Raw assets keep the extension in their public_id; image/video pass it as the format.
  const ext = resourceType === "raw" ? null : path.match(/^(.+)\.([a-z0-9]+)$/i);
  if (resourceType !== "raw" && !ext) return null;
  return cloudinary.utils.private_download_url(ext ? ext[1] : path, ext ? ext[2] : "", {
    resource_type: resourceType,
    type: "upload",
    attachment: opts.attachment ?? false,
    expires_at: Math.floor(Date.now() / 1000) + SIGNED_DOWNLOAD_TTL_SECONDS,
  });
}

/**
 * Extract the public_id from any of OUR Cloudinary delivery URLs (raw upload
 * URLs and transformed ones like `/upload/so_0,f_jpg/v123/nutriyet/hero/x.jpg`).
 * Returns null for non-Cloudinary URLs, other clouds, or anything outside the
 * `nutriyet/` namespace — so callers can never destroy an asset we don't own.
 */
export function publicIdFromUrl(url: string | null | undefined): string | null {
  if (!url || !cloudinaryEnabled) return null;
  if (!url.includes(`res.cloudinary.com/${env.cloudinaryCloudName}/`)) return null;
  const m = url.match(/\/upload\/(.+)$/);
  if (!m) return null;
  const segments = m[1].split("/");
  // Drop transformation segments (contain "_" params separated by commas, e.g.
  // "so_0,f_jpg,q_auto") and the version segment ("v1234567890").
  while (segments.length > 1 && (/^v\d+$/.test(segments[0]) || /(^|,)[a-z]{1,4}_[^/]*$/.test(segments[0]))) {
    segments.shift();
  }
  const publicId = segments.join("/").replace(/\.[a-z0-9]+(\?.*)?$/i, "");
  return publicId.startsWith("nutriyet/") ? publicId : null;
}

/**
 * Completely remove an uploaded asset by its delivery URL: the original file,
 * every derived/transformed version, and (via `invalidate`) the CDN-cached
 * copies. Tries the matching resource type first, then the other, so a video
 * poster URL (image transform of a video public_id) still resolves. Best-effort:
 * never throws (the DB record is the source of truth; an orphan is logged).
 * Returns true when Cloudinary confirmed the deletion.
 */
export async function destroyAssetByUrl(url: string | null | undefined): Promise<boolean> {
  const publicId = publicIdFromUrl(url);
  if (!publicId) return false;
  const looksVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url!);
  const order: ("video" | "image")[] = looksVideo ? ["video", "image"] : ["image", "video"];
  for (const resourceType of order) {
    try {
      const res = (await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
      })) as { result?: string };
      if (res?.result === "ok") return true;
      // "not found" → try the other resource type.
    } catch (err) {
      console.error(`[cloudinary] destroy ${resourceType}/${publicId} failed:`, err);
    }
  }
  console.warn(`[cloudinary] asset not removed (may be orphaned): ${publicId}`);
  return false;
}
