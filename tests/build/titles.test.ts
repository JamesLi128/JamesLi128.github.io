import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Same walkFiles/htmlFiles helper pattern as tests/build/links.test.ts.
function walkFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return walkFiles(path);
    return [path];
  });
}

function htmlFiles(dir: string): string[] {
  return walkFiles(dir).filter((path) => path.endsWith(".html"));
}

describe("page titles", () => {
  it("gives every built page a non-empty <title>", () => {
    // Regression guard for the Prose.astro bug where a markdown page's
    // layout never received its title (Astro.props.title vs the
    // Astro.props.frontmatter.title it actually needed), shipping a
    // literal empty <title></title> on dist/dev/math-test/index.html.
    const empty: string[] = [];
    for (const page of htmlFiles("dist")) {
      const html = readFileSync(page, "utf8");
      const match = html.match(/<title>([^<]*)<\/title>/);
      if (!match || match[1].trim() === "") empty.push(page);
    }
    expect(empty).toEqual([]);
  });
});
