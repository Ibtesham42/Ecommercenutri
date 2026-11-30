import { describe, it, expect } from "vitest";
import { excerptRepeatsOpening, prepareArticleHtml, readingMinutes, topicSlug } from "@/lib/journal";

const TITLE = "Makhana Recipes: From Mithila’s Traditional Kitchen";

describe("prepareArticleHtml", () => {
  it("drops a leading title written as bare text", () => {
    const html = `${TITLE}\n\n<p>Makhana is having a second life.</p>`;
    expect(prepareArticleHtml(html, TITLE)).toBe("<p>Makhana is having a second life.</p>");
  });

  it("drops a leading title paragraph, ignoring tags and entities", () => {
    const html = `<p><strong>Makhana Recipes: From Mithila&rsquo;s Traditional Kitchen</strong></p><p>Body</p>`;
    expect(prepareArticleHtml(html, "Makhana Recipes: From Mithila’s Traditional Kitchen")).toBe("<p>Body</p>");
  });

  it("keeps an opening paragraph that is not the title", () => {
    const html = "<p>Makhana is a seed.</p><p>More.</p>";
    expect(prepareArticleHtml(html, TITLE)).toBe(html);
  });

  it("groups recipe Ingredients and Method lists into blocks", () => {
    const html = "<h3>Ingredients</h3>\n<ul><li>2 cups makhana</li></ul><h3>Method</h3><ol><li>Roast.</li></ol>";
    const out = prepareArticleHtml(html, TITLE);
    expect(out).toContain('<div class="recipe-block recipe-ingredients"><h3>Ingredients</h3><ul><li>2 cups makhana</li></ul></div>');
    expect(out).toContain('<div class="recipe-block recipe-method"><h3>Method</h3><ol><li>Roast.</li></ol></div>');
  });

  it("leaves other h3 sections alone", () => {
    const html = "<h3>Why Crushing Matters</h3><p>Texture.</p>";
    expect(prepareArticleHtml(html, TITLE)).toBe(html);
  });
});

describe("excerptRepeatsOpening", () => {
  it("detects an excerpt that is the first paragraph (punctuation aside)", () => {
    const html = "<p> Makhana—better known globally as fox nut or gorgon nut—is having a remarkable second life.</p>";
    expect(excerptRepeatsOpening("Makhana better known globally as fox nut or gorgon nut is having a remarkable second life.", html)).toBe(true);
  });

  it("keeps a genuine summary", () => {
    const html = "<p>Makhana is a popular edible seed enjoyed in India.</p>";
    expect(excerptRepeatsOpening("What is makhana? Learn what fox nuts are and where they come from.", html)).toBe(false);
  });
});

describe("readingMinutes / topicSlug", () => {
  it("counts ~220 words a minute, minimum 1", () => {
    expect(readingMinutes("<p>short</p>")).toBe(1);
    expect(readingMinutes(`<p>${"word ".repeat(2200)}</p>`)).toBe(10);
  });
  it("slugs topics", () => {
    expect(topicSlug("Makhana Recipes")).toBe("makhana-recipes");
  });
});

describe("pantryKeyword", () => {
  it("finds the pantry word a story or product is about", async () => {
    const { pantryKeyword } = await import("@/lib/journal");
    expect(pantryKeyword("Makhana Recipes: From Mithila")).toBe("makhana");
    expect(pantryKeyword("What is Moringa?")).toBe("moringa");
    expect(pantryKeyword("Office snacking ideas")).toBeNull();
  });
});
