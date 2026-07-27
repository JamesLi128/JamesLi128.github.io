import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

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

// Every real output path in `dist/`, as exact strings relative to `dist/`
// with `/` separators, built by walking the directory once. `existsSync`
// alone can't be trusted for this check: on a case-insensitive filesystem
// (e.g. this machine's default APFS), `existsSync("dist/Blog")` returns
// true even though only `dist/blog` was ever built, so a case-mismatched
// href would pass here and then 404 on GitHub Pages, which serves from a
// case-sensitive origin. Comparing hrefs against this pre-walked set with
// exact string equality removes the filesystem's case-folding from the
// equation entirely.
function realPaths(dir: string): Set<string> {
  return new Set(
    walkFiles(dir).map((path) => relative(dir, path).split(sep).join("/")),
  );
}

function resolves(href: string, paths: Set<string>): boolean {
  const path = href.split("#")[0].split("?")[0];
  if (path === "" || path === "/") return paths.has("index.html");
  const rel = path.replace(/^\//, "").replace(/\/$/, "");
  return (
    paths.has(rel) || paths.has(`${rel}.html`) || paths.has(`${rel}/index.html`)
  );
}

describe("internal links", () => {
  const pages = htmlFiles("dist");
  const paths = realPaths("dist");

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
        if (!resolves(href, paths)) broken.push(`${page} -> ${href}`);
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
        if (!resolves(src, paths)) broken.push(`${page} -> ${src}`);
      }
    }
    expect(broken).toEqual([]);
  });
});
