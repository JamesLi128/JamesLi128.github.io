import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return path.endsWith(".html") ? [path] : [];
  });
}

function resolves(href: string): boolean {
  const path = href.split("#")[0].split("?")[0];
  if (path === "" || path === "/") return existsSync("dist/index.html");
  const base = join("dist", path);
  return (
    existsSync(base) ||
    existsSync(`${base}.html`) ||
    existsSync(join(base, "index.html"))
  );
}

describe("internal links", () => {
  const pages = htmlFiles("dist");

  it("builds more than one page", () => {
    expect(pages.length).toBeGreaterThan(4);
  });

  it("resolves every root-relative link", () => {
    const broken: string[] = [];
    for (const page of pages) {
      const html = readFileSync(page, "utf8");
      for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
        const href = match[1];
        if (href.startsWith("//")) continue;
        if (!resolves(href)) broken.push(`${page} -> ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });

  // Beyond the brief: also check `src` attributes (images, etc.), not just
  // `href`. The only `src` in the built site is the headshot driven by
  // `site.photo` — a typo there ships a broken <img> the same way a typo'd
  // href ships a dead link, and `resolves()` already generalizes to it for
  // free. See task-9-report.md for the reasoning.
  it("resolves every root-relative asset reference", () => {
    const broken: string[] = [];
    for (const page of pages) {
      const html = readFileSync(page, "utf8");
      for (const match of html.matchAll(/src="(\/[^"]*)"/g)) {
        const src = match[1];
        if (src.startsWith("//")) continue;
        if (!resolves(src)) broken.push(`${page} -> ${src}`);
      }
    }
    expect(broken).toEqual([]);
  });
});
