import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { publications } from "../../src/data/publications";

const html = readFileSync("dist/publications/index.html", "utf8");

describe("publications page", () => {
  it("lists every publication", () => {
    expect(html).toContain("Decouple and Distill");
    expect(html).toContain("Graph Sampling for Scalable and Expressive");
    expect(html).toContain("Implementation of pretrained CNNs");
  });

  it("groups by year, newest first", () => {
    // Match the year headings by their content rather than their class - the
    // class is presentational and has already changed once (mono -> eyebrow).
    const years = [...html.matchAll(/<h2[^>]*>(\d{4})</g)].map((m) =>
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

  // The two tests below read their expectations out of publications.ts rather
  // than hardcoding strings. The hardcoded versions asserted on a "Under
  // review" status and an arXiv link that were later commented out of the
  // data, which broke `npm test` - and therefore the deploy workflow, which
  // gates on it - without anyone touching the tests. Deriving from the data
  // means an entry losing a status or a link is a content change, not a test
  // failure, while an entry that HAS one is still covered.

  it("shows review status where present", () => {
    const statuses = publications
      .map((publication) => publication.status)
      .filter((status): status is string => Boolean(status));
    for (const status of statuses) {
      expect(html).toContain(status);
    }
  });

  it("links out to every link set on a publication", () => {
    const hrefs = publications
      .flatMap((publication) => Object.values(publication.links ?? {}))
      .filter((href): href is string => Boolean(href));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(html).toContain(href);
    }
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
