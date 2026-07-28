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
    expect(html).toContain("ieeexplore.ieee.org");
  });

  it("never links to the mismatched EUSIPCO arXiv revision", () => {
    // arxiv.org/abs/2410.16593 now resolves to a later revision of that
    // paper (v6, retitled, with a different author list that no longer
    // includes the site owner) - actively misleading if linked. The owner
    // decided to drop the link entirely rather than point at a revision
    // they're not on. This guards against it silently coming back.
    expect(html).not.toContain("arxiv.org/abs/2410.16593");
  });

  it("renders the EUSIPCO entry with no links row", () => {
    const eusipcoIndex = html.indexOf("Graph Sampling for Scalable and Expressive");
    expect(eusipcoIndex).toBeGreaterThan(-1);
    const nextLi = html.indexOf("<li", eusipcoIndex);
    const entryHtml = html.slice(
      eusipcoIndex,
      nextLi === -1 ? undefined : nextLi,
    );
    expect(entryHtml).not.toMatch(/class="links"/);
  });

  it("restores the full venue strings for EUSIPCO and ICISCAE", () => {
    expect(html).toContain("2025 33rd European Signal Processing Conference (EUSIPCO)");
    expect(html).toContain(
      "2022 IEEE 5th International Conference on Information Systems and Computer Aided Education (ICISCAE)",
    );
  });
});
