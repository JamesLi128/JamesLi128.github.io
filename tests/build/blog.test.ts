import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("blog", () => {
  it("builds the migrated post at its filename slug", () => {
    expect(existsSync("dist/blog/web-development-with-ai/index.html")).toBe(true);
  });

  it("lists the post on the index, grouped under its year", () => {
    const index = readFileSync("dist/blog/index.html", "utf8");
    expect(index).toContain("/blog/web-development-with-ai");
    expect(index).toContain("Web Development with AI");
    expect(index).toContain("2025");
  });

  it("renders the post title and date", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toContain("Web Development with AI");
    expect(post).toContain("Aug 26, 2025");
  });

  it("marks the post as an article for Open Graph", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toContain('property="og:type" content="article"');
  });

  it("gives headings ids so the table of contents can link to them", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toMatch(/<h2 id="[^"]+"/);
  });

  it("excludes draft posts from the build entirely", () => {
    expect(existsSync("dist/blog/_draft-fixture/index.html")).toBe(false);
    const index = readFileSync("dist/blog/index.html", "utf8");
    expect(index).not.toContain("Unpublished Draft");
  });
});
