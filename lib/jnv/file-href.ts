/**
 * Where the student portal should open/download a resource from (client-safe).
 *
 * Cloudinary refuses to serve PDF and ZIP files from its public CDN URLs on this
 * account (401 "deny or ACL failure"), so those go through our own route, which
 * redirects to a short-lived signed download link. Everything else is delivered
 * publicly and keeps its direct URL — the Office Online viewer requires one.
 */
export function needsSignedDelivery(fileKind: string): boolean {
  return fileKind === "PDF" || fileKind === "ZIP";
}

export function jnvSignedFileHref(resourceId: string, opts: { download?: boolean } = {}): string {
  return `/api/jnv/file/${encodeURIComponent(resourceId)}${opts.download ? "?download=1" : ""}`;
}
