import { describe, expect, it, vi } from "vitest";

interface FakeEntry {
  id: string;
  data: { title: string; date: Date; description: string; draft: boolean };
}

const fixtureEntries: FakeEntry[] = [
  {
    id: "older-post",
    data: { title: "Older", date: new Date("2024-01-01"), description: "d", draft: false },
  },
  {
    id: "newer-post",
    data: { title: "Newer", date: new Date("2025-06-01"), description: "d", draft: false },
  },
  {
    id: "draft-post",
    data: { title: "Draft", date: new Date("2025-12-01"), description: "d", draft: true },
  },
];

vi.mock("astro:content", () => ({
  getCollection: vi.fn(async (_name: string, filter?: (entry: FakeEntry) => boolean) => {
    return filter ? fixtureEntries.filter(filter) : fixtureEntries;
  }),
}));

describe("getPublishedPosts", () => {
  it("excludes drafts and orders published posts newest first", async () => {
    const { getPublishedPosts } = await import("../../src/lib/posts");
    const posts = await getPublishedPosts();
    expect(posts.map((p) => p.id)).toEqual(["newer-post", "older-post"]);
  });
});

describe("formatDate", () => {
  it("formats a date-only value without shifting to the previous day", async () => {
    const { formatDate } = await import("../../src/lib/posts");
    expect(formatDate(new Date("2025-08-26"))).toBe("Aug 26, 2025");
  });
});
