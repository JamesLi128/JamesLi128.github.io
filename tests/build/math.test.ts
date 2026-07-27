import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/dev/math-test/index.html", "utf8");

describe("math rendering", () => {
  it("typesets math at build time", () => {
    expect(html).toContain('class="katex"');
  });

  it("emits display math as a katex-display block", () => {
    expect(html).toContain("katex-display");
  });

  it("ships no raw dollar-delimited source", () => {
    expect(html).not.toMatch(/\$\\?[A-Za-z]/);
  });

  it("expands macros rather than emitting them literally", () => {
    // KaTeX always embeds the original TeX source verbatim inside a hidden
    // <annotation encoding="application/x-tex"> element (for copy/paste and
    // accessibility) — that element legitimately contains "\argmin"/"\norm"
    // regardless of whether the macro expanded correctly. The real signal
    // that macros were expanded (rather than left as unrecognized literal
    // text) is in the *rendered* math: the visible katex-html spans and the
    // semantic MathML <mrow>, both of which sit outside the annotation. So
    // we strip annotation contents before asserting the raw macro names are
    // gone, and separately assert there's no katex-error node (which is how
    // KaTeX marks an unrecognized/failed macro).
    const withoutAnnotations = html.replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, "");
    expect(withoutAnnotations).not.toContain("\\argmin");
    expect(withoutAnnotations).not.toContain("\\norm");
    expect(html).not.toContain("katex-error");
    // KaTeX renders \argmin as "arg" + "min" joined by a thin space (U+2009)
    // inside the MathML <mi>, not an ASCII space — confirmed by inspecting
    // the built output.
    expect(html).toContain("arg min");
  });

  it("renders the aligned environment", () => {
    expect(html).toContain("mtable");
  });

  it("loads no math JavaScript", () => {
    expect(html).not.toMatch(/katex\.min\.js|mathjax/i);
  });

  it("highlights code with dual Shiki themes", () => {
    expect(html).toContain("astro-code");
    expect(html).toContain("--shiki-dark");
  });
});
