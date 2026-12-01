import { describe, it, expect } from "vitest";
import { consentFromCookieString, parseConsent, serializeConsent } from "@/lib/consent";

describe("consent cookie", () => {
  it("round-trips every combination", () => {
    for (const analytics of [true, false]) {
      for (const marketing of [true, false]) {
        expect(parseConsent(serializeConsent({ analytics, marketing }))).toEqual({ analytics, marketing });
      }
    }
  });

  it("treats missing, malformed and other-version values as no choice", () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("")).toBeNull();
    expect(parseConsent("yes")).toBeNull();
    expect(parseConsent("v1.a2.m0")).toBeNull();
    expect(parseConsent("v2.a1.m1")).toBeNull();
  });

  it("reads the choice out of a full cookie header", () => {
    const header = `nut_anon=abc; nut_consent=${encodeURIComponent("v1.a1.m0")}; theme=light`;
    expect(consentFromCookieString(header)).toEqual({ analytics: true, marketing: false });
    expect(consentFromCookieString("nut_anon=abc")).toBeNull();
    // A similarly named cookie must not be mistaken for the consent cookie.
    expect(consentFromCookieString("xnut_consent=v1.a1.m1")).toBeNull();
  });
});
