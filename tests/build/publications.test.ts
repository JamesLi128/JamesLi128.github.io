import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/publications/index.html", "utf8");

describe("publications page", () => {
  it("lists every publication", () => {
    expect(html).toContain("FedGTEA");
    expect(html).toContain("Graph Sampling for Scalable and Expressive");
    expect(html).toContain("Implementation of pretrained CNNs");
  });

  it("groups by year, newest first", () => {
    const years = [...html.matchAll(/<h2 class="mono"[^>]*>(\d{4})</g)].map((m) =>
      Number(m[1]),
    );
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(years[0]).toBe(2026);
  });

  it("emphasises the site owner in each author list", () => {
    // Astro scopes component styles by adding a data-astro-cid-* attribute
    // to every element in PublicationItem.astro, so <strong> never appears
    // bare in the output — match the tag while ignoring that attribute.
    expect(html).toMatch(/<strong[^>]*>Haolin Li<\/strong>/);
    expect(html).not.toMatch(/<strong[^>]*>Hoda Bidkhori<\/strong>/);
  });

  it("shows review status where present", () => {
    expect(html).toContain("Under review");
  });

  it("links out to arXiv and DOI", () => {
    expect(html).toContain("https://arxiv.org/abs/2510.12927");
    expect(html).toContain("https://arxiv.org/abs/2410.16593");
    expect(html).toContain("ieeexplore.ieee.org");
  });
});
