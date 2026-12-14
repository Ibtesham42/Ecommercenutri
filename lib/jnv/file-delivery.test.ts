import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { jnvSignedFileHref, needsSignedDelivery } from "@/lib/jnv/file-href";

const getJnvResourceById = vi.hoisted(() => vi.fn());
vi.mock("@/lib/queries/jnv", () => ({ getJnvResourceById }));

const BASE = "https://res.cloudinary.com/test-cloud";
let signedDownloadUrl: typeof import("@/lib/cloudinary").signedDownloadUrl;
let GET: typeof import("@/app/api/jnv/file/[id]/route").GET;

beforeAll(async () => {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", "test-cloud");
  vi.stubEnv("CLOUDINARY_API_KEY", "test-key");
  vi.stubEnv("CLOUDINARY_API_SECRET", "test-secret");
  vi.resetModules();
  ({ signedDownloadUrl } = await import("@/lib/cloudinary"));
  ({ GET } = await import("@/app/api/jnv/file/[id]/route"));
});
beforeEach(() => {
  getJnvResourceById.mockReset();
});

describe("signedDownloadUrl", () => {
  it("signs a PDF (stored as an image asset) with its format split out", () => {
    const u = new URL(signedDownloadUrl(`${BASE}/image/upload/v1/nutriyet/jnv/class-10/abc.pdf`)!);
    expect(u.origin + u.pathname).toBe("https://api.cloudinary.com/v1_1/test-cloud/image/download");
    expect(u.searchParams.get("public_id")).toBe("nutriyet/jnv/class-10/abc");
    expect(u.searchParams.get("format")).toBe("pdf");
    expect(u.searchParams.get("signature")).toBeTruthy();
    expect(Number(u.searchParams.get("expires_at"))).toBeGreaterThan(Date.now() / 1000);
    expect(u.toString()).not.toContain("test-secret");
  });

  it("keeps the extension in the public_id of raw files such as ZIPs", () => {
    const u = new URL(signedDownloadUrl(`${BASE}/raw/upload/v1/nutriyet/jnv/class-10/abc.zip`)!);
    expect(u.pathname).toBe("/v1_1/test-cloud/raw/download");
    expect(u.searchParams.get("public_id")).toBe("nutriyet/jnv/class-10/abc.zip");
  });

  it("refuses other hosts, other clouds and files outside our namespace", () => {
    for (const url of [
      "https://evil.com/test-cloud/image/upload/v1/nutriyet/jnv/a.pdf",
      "https://res.cloudinary.com/other/image/upload/v1/nutriyet/jnv/a.pdf",
      `${BASE}/image/upload/v1/private/a.pdf`,
      "not a url",
    ]) {
      expect(signedDownloadUrl(url)).toBeNull();
    }
  });
});

describe("GET /api/jnv/file/[id]", () => {
  const call = (qs = "") =>
    GET(new Request(`https://x.test/api/jnv/file/r1${qs}`), { params: Promise.resolve({ id: "r1" }) });

  it("redirects to a signed link, as an attachment only when downloading", async () => {
    getJnvResourceById.mockResolvedValue({ fileUrl: `${BASE}/image/upload/v1/nutriyet/jnv/a.pdf` });
    const open = await call();
    expect(open.status).toBe(302);
    expect(open.headers.get("cache-control")).toContain("no-store");
    const attachment = async (r: Response) => new URL(r.headers.get("location")!).searchParams.get("attachment");
    expect(await attachment(open)).not.toBe("true");
    expect(await attachment(await call("?download=1"))).toBe("true");
  });

  it("404s an unknown resource and 503s when the lookup fails", async () => {
    getJnvResourceById.mockResolvedValue(null);
    expect((await call()).status).toBe(404);
    vi.spyOn(console, "error").mockImplementation(() => {});
    getJnvResourceById.mockRejectedValue(new Error("db down"));
    expect((await call()).status).toBe(503);
  });
});

it("only PDF and ZIP use signed delivery", () => {
  expect(["PDF", "ZIP", "DOC", "PPT", "IMAGE", "VIDEO"].filter(needsSignedDelivery)).toEqual(["PDF", "ZIP"]);
  expect(jnvSignedFileHref("r1", { download: true })).toBe("/api/jnv/file/r1?download=1");
});
