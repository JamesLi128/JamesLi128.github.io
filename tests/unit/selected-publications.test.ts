import { describe, expect, it } from "vitest";
import type { Publication } from "../../src/data/publications";

// NOTE: src/pages/index.astro computes `selected` inline as
//   [...publications].sort((a, b) => b.year - a.year).slice(0, 3)
// with no extracted helper to import (see Task 7 brief — no lib helper was
// requested and nothing else consumes one). This test duplicates that exact
// expression against a fixture of MORE than 3 publications, so it does NOT
// prove index.astro actually uses this expression — only that the expression
// itself correctly caps at 3 and orders newest-first. Full end-to-end proof
// that the page applies a cap still relies on tests/build/home.test.ts,
// which currently cannot discriminate because the real dataset has only 3
// entries.
const fixturePublications: Publication[] = [
  { title: "Paper A", authors: ["Author"], venue: "Venue", year: 2021 },
  { title: "Paper B", authors: ["Author"], venue: "Venue", year: 2024 },
  { title: "Paper C", authors: ["Author"], venue: "Venue", year: 2023 },
  { title: "Paper D", authors: ["Author"], venue: "Venue", year: 2025 },
  { title: "Paper E", authors: ["Author"], venue: "Venue", year: 2022 },
];

describe("selected publications cap (duplicated page expression)", () => {
  it("caps at 3 and orders newest-first when more than 3 exist", () => {
    const selected = [...fixturePublications]
      .sort((a, b) => b.year - a.year)
      .slice(0, 3);

    expect(selected).toHaveLength(3);
    expect(selected.map((p) => p.year)).toEqual([2025, 2024, 2023]);
  });
});
