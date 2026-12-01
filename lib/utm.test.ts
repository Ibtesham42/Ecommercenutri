import { describe, it, expect } from "vitest";
import {
  parseUtm,
  serializeUtm,
  utmFromCookieString,
  utmFromSearchParams,
  utmLabel,
  utmSourceFromLabel,
} from "@/lib/utm";

const qs = (s: string) => new URLSearchParams(s);

describe("utmFromSearchParams", () => {
  it("requires utm_source", () => {
    expect(utmFromSearchParams(qs("utm_medium=social&utm_campaign=x"))).toBeNull();
    expect(utmFromSearchParams(qs(""))).toBeNull();
  });

  it("normalises case, strips unsafe characters and caps length", () => {
    const u = utmFromSearchParams(
      qs(`utm_source=Instagram&utm_medium=Social&utm_campaign=<script>Diwali|Sale&utm_content=${"a".repeat(100)}`),
    );
    expect(u).toEqual({
      source: "instagram",
      medium: "social",
      campaign: "scriptdiwalisale",
      content: "a".repeat(60),
    });
  });

  it("ignores ad click ids and other params", () => {
    expect(utmFromSearchParams(qs("utm_source=facebook&fbclid=SECRET&gclid=X&ref=abc"))).toEqual({ source: "facebook" });
  });
});

describe("cookie round trip", () => {
  it("serialises and parses back", () => {
    const u = { source: "instagram", medium: "reel", campaign: "december-makhana", content: "reel-01" };
    expect(parseUtm(serializeUtm(u))).toEqual(u);
    expect(utmFromCookieString(`a=1; nut_utm=${encodeURIComponent(serializeUtm(u))}; b=2`)).toEqual(u);
  });

  it("rejects malformed values", () => {
    expect(parseUtm("")).toBeNull();
    expect(parseUtm("only|three|parts")).toBeNull();
    expect(parseUtm("||||")).toBeNull();
    expect(parseUtm("%E0%A4%A")).toBeNull();
  });
});

describe("labels", () => {
  it("builds and reads the first-party label", () => {
    const label = utmLabel({ source: "whatsapp", campaign: "launch" });
    expect(label).toBe("utm:whatsapp/-/launch");
    expect(utmSourceFromLabel(label)).toBe("whatsapp");
    expect(utmSourceFromLabel("claim-coupon")).toBeNull();
    expect(utmSourceFromLabel(null)).toBeNull();
  });
});
