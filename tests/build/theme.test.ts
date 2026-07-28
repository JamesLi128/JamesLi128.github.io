import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/index.html", "utf8");

describe("theme setup", () => {
  it("applies the theme before any stylesheet loads", () => {
    const scriptAt = html.indexOf("document.documentElement.dataset.theme");
    const styleAt = html.indexOf("<link rel=\"stylesheet\"");
    expect(scriptAt).toBeGreaterThan(-1);
    expect(styleAt).toBeGreaterThan(-1);
    expect(scriptAt).toBeLessThan(styleAt);
  });

  it("reads the stored preference and falls back to the system setting", () => {
    expect(html).toContain('localStorage.getItem("theme")');
    expect(html).toContain("prefers-color-scheme: dark");
  });

  it("defines tokens for both themes", () => {
    const cssHref = html.match(/href="(\/_astro\/[^"]+\.css)"/)?.[1];
    expect(cssHref).toBeTruthy();
    const css = readFileSync(`dist${cssHref}`, "utf8");
    // Astro 7's CSS minifier drops quotes from attribute selectors when the
    // value is a valid identifier, emitting `[data-theme=dark]` instead of
    // `[data-theme="dark"]`. Match both forms.
    expect(css).toMatch(/\[data-theme=["']?dark["']?\]/);
    expect(css).toContain("--ink");
  });
});
