import { describe, expect, it } from "vitest";
import { profileHandle, seedSocialLinks, socialLinksSchema, socialUrlProblem } from "@/lib/social-links";

describe("social links", () => {
  it("checks each platform's host and https", () => {
    expect(socialUrlProblem("instagram", "https://instagram.com/nutriyet_in")).toBeNull();
    expect(socialUrlProblem("instagram", "https://www.instagram.com/nutriyet_in/")).toBeNull();
    expect(socialUrlProblem("instagram", "https://facebook.com/x")).toMatch(/Instagram/);
    expect(socialUrlProblem("facebook", "http://facebook.com/x")).toMatch(/https/);
    expect(socialUrlProblem("whatsapp", "https://wa.me/917000000000")).toBeNull();
    expect(socialUrlProblem("x", "https://twitter.com/a")).toBeNull();
    expect(socialUrlProblem("other", "https://example.org")).toBeNull();
    expect(socialUrlProblem("other", "javascript:alert(1)")).not.toBeNull();
    expect(socialUrlProblem("youtube", "")).not.toBeNull();
    // Look-alike hosts are rejected.
    expect(socialUrlProblem("instagram", "https://instagram.com.evil.io/x")).not.toBeNull();
  });

  it("seeds only from saved values — never placeholder handles", () => {
    const links = seedSocialLinks({ instagram: "https://instagram.com/nutriyet_in", facebook: null, whatsapp: "+91 70613 74718", twitter: "" });
    expect(links.map((l) => [l.platform, l.url])).toEqual([
      ["instagram", "https://instagram.com/nutriyet_in"],
      ["whatsapp", "https://wa.me/917061374718"],
    ]);
    expect(seedSocialLinks({})).toEqual([]);
  });

  it("schema rejects an invalid row", () => {
    expect(socialLinksSchema.safeParse([{ id: "a", platform: "instagram", label: "", url: "https://example.com", enabled: true }]).success).toBe(false);
    expect(socialLinksSchema.safeParse([{ id: "a", platform: "instagram", label: "", url: "https://instagram.com/a", enabled: false }]).success).toBe(true);
  });

  it("derives a profile handle", () => {
    expect(profileHandle("https://instagram.com/nutriyet_in/")).toBe("@nutriyet_in");
    expect(profileHandle("https://instagram.com/p/abc123")).toBeNull();
    expect(profileHandle("https://instagram.com/")).toBeNull();
  });
});
