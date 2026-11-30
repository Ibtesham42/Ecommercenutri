import { describe, expect, it } from "vitest";
import {
  ABOUT_SECTION_KEYS,
  DEFAULT_ABOUT,
  aboutContentSchema,
  linkProblem,
  memberReady,
  normalizeSections,
  paragraphs,
  resolveAboutContent,
  sectionBlocker,
} from "@/lib/about-content";

describe("about content catalog", () => {
  it("defaults are valid; only owner-supplied people, other owner content empty", () => {
    expect(aboutContentSchema.safeParse(DEFAULT_ABOUT).success).toBe(true);
    expect(DEFAULT_ABOUT.team.members.map((m) => m.name)).toEqual(["Khalid Reza", "Ibtesham Akhtar", "Iftekhar Alam"]);
    expect(DEFAULT_ABOUT.team.members.every((m) => m.photo.url.startsWith("/team/") && m.photo.alt)).toBe(true);
    expect(DEFAULT_ABOUT.founder.message).toBe("");
    expect(DEFAULT_ABOUT.gallery.photos).toEqual([]);
  });

  it("owner-only sections stay hidden until filled", () => {
    const c = structuredClone(DEFAULT_ABOUT);
    c.team.members = c.team.members.map((m) => ({ ...m, name: "" }));
    c.mission.mission = "";
    c.mission.vision = "";
    for (const k of ["founder", "team", "mission", "gallery"] as const) expect(sectionBlocker(c, k, 1)).not.toBeNull();
    expect(sectionBlocker(c, "social", 0)).not.toBeNull();
    expect(sectionBlocker(c, "social", 2)).toBeNull();
    c.team.members[1].name = "A. Person";
    expect(sectionBlocker(c, "team", 0)).toBeNull();
    c.team.members[1].visible = false;
    expect(memberReady(c.team.members[1])).toBe(false);
    c.founder.message = "Hello";
    expect(sectionBlocker(c, "founder", 0)).toBeNull();
  });

  it("resolves stored JSON section by section, falling back on bad data", () => {
    const r = resolveAboutContent({ hero: { ...DEFAULT_ABOUT.hero, title: "Custom" }, story: { nonsense: true }, sections: [{ key: "cta", enabled: false }] });
    expect(r.hero.title).toBe("Custom");
    expect(r.story).toEqual(DEFAULT_ABOUT.story);
    expect(r.sections[0]).toEqual({ key: "cta", enabled: false });
    expect(r.sections.map((s) => s.key).sort()).toEqual([...ABOUT_SECTION_KEYS].sort());
    expect(resolveAboutContent(null)).toEqual(DEFAULT_ABOUT);
  });

  it("normalizes section order: dedupes, drops unknown keys, appends new ones", () => {
    const out = normalizeSections([{ key: "team", enabled: true }, { key: "team", enabled: false }, { key: "bogus", enabled: true }]);
    expect(out[0]).toEqual({ key: "team", enabled: true });
    expect(out).toHaveLength(ABOUT_SECTION_KEYS.length);
  });

  it("validates links and images", () => {
    expect(linkProblem("")).toBeNull();
    expect(linkProblem("/products")).toBeNull();
    expect(linkProblem("#roots")).toBeNull();
    expect(linkProblem("https://example.com")).toBeNull();
    expect(linkProblem("//evil.com")).not.toBeNull();
    expect(linkProblem("javascript:alert(1)")).not.toBeNull();
    expect(linkProblem("http://insecure.com")).not.toBeNull();
    const bad = structuredClone(DEFAULT_ABOUT);
    bad.hero.image.url = "javascript:alert(1)";
    expect(aboutContentSchema.safeParse(bad).success).toBe(false);
    const local = structuredClone(DEFAULT_ABOUT);
    local.hero.image.url = "/team/khalid-reza.jpg";
    expect(aboutContentSchema.safeParse(local).success).toBe(true);
    local.hero.image.url = "//evil.com/x.jpg";
    expect(aboutContentSchema.safeParse(local).success).toBe(false);
    const empty = structuredClone(DEFAULT_ABOUT);
    empty.hero.title = "  ";
    expect(aboutContentSchema.safeParse(empty).success).toBe(false);
  });

  it("splits paragraphs on blank lines only", () => {
    expect(paragraphs("One\nstill one\n\nTwo\n\n\n")).toEqual(["One\nstill one", "Two"]);
  });
});
