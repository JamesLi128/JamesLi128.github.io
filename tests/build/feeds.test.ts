import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("feeds and error page", () => {
  it("emits an RSS feed containing published posts", () => {
    const xml = readFileSync("dist/rss.xml", "utf8");
    expect(xml).toContain("<rss");
    expect(xml).toContain("Web Development with AI");
    expect(xml).toContain("/blog/web-development-with-ai/");
  });

  it("does not emit draft posts in the RSS feed", () => {
    const xml = readFileSync("dist/rss.xml", "utf8");
    expect(xml).not.toContain("Unpublished Draft");
    expect(xml).not.toContain("_draft-fixture");
  });

  it("emits a sitemap that excludes the fixture page", () => {
    expect(existsSync("dist/sitemap-index.xml")).toBe(true);
    const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
    expect(sitemap).toContain("https://jamesli128.github.io/");
    expect(sitemap).not.toContain("/dev/");
  });

  it("marks the fixture page noindex", () => {
    const html = readFileSync("dist/dev/math-test/index.html", "utf8");
    expect(html).toContain('name="robots" content="noindex"');
  });

  it("does not mark real pages noindex", () => {
    const html = readFileSync("dist/index.html", "utf8");
    expect(html).not.toContain('content="noindex"');
  });

  it("builds a 404 page", () => {
    expect(existsSync("dist/404.html")).toBe(true);
  });

  it("advertises the feed from every page", () => {
    const html = readFileSync("dist/index.html", "utf8");
    expect(html).toContain('type="application/rss+xml"');
  });
});
