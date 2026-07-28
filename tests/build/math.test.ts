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

  it("expands custom (non-built-in) macros rather than emitting them literally", () => {
    // \norm, \abs, and \inner are NOT defined by KaTeX itself - confirmed by
    // grepping node_modules/katex/dist/katex.js for defineMacro/defineSymbol
    // entries under these names (none exist). So their expansion here is
    // genuine evidence that our custom `katexMacros` map (src/lib/katex-macros.ts)
    // is actually wired into rehype-katex, unlike e.g. \R, \N, \Z, \argmin,
    // \argmax - those ARE KaTeX built-ins (see katex.js ~15287-15349) and
    // would render identically even if `katexMacros` were deleted entirely,
    // so they are deliberately NOT used as evidence in this assertion.
    // (Mutation-tested: deleting \norm/\abs/\inner from katex-macros.ts each
    // independently fails this test; deleting \argmin does not, which is
    // expected since it is not asserted here.)
    //
    // KaTeX always embeds the original TeX source verbatim inside a hidden
    // <annotation encoding="application/x-tex"> element (for copy/paste and
    // accessibility) - that element legitimately contains "\norm" etc.
    // regardless of whether the macro expanded correctly, so we strip it
    // before checking for literal macro names.
    const withoutAnnotations = html.replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, "");
    expect(withoutAnnotations).not.toContain("\\norm");
    expect(withoutAnnotations).not.toContain("\\abs");
    expect(withoutAnnotations).not.toContain("\\inner");
  });

  it("renders no unsupported-command fallback text", () => {
    // Under this project's required `throwOnError: false`, KaTeX never emits
    // a `katex-error` class - that class is only produced when throwOnError
    // is true. With it false, an undefined/unrecognized control sequence
    // instead falls through `formatUnsupportedCmd` and is rendered as
    // literal inline text colored with `errorColor` (default `#cc0000`),
    // while the rest of the expression still parses normally. (Mutation-
    // tested: deleting \norm from katex-macros.ts renders literal "\norm"
    // text wrapped in `style="color:#cc0000;"` spans, with zero
    // `katex-error` occurrences anywhere in the page.) So the correct
    // catch-all guard against a macro that fails to expand is checking for
    // the absence of that error color, not the absence of `katex-error`.
    const articleMatch = html.match(/<article class="prose">([\s\S]*)<\/article>/);
    expect(articleMatch).not.toBeNull();
    expect(articleMatch![1]).not.toContain("color:#cc0000");
  });

  it("renders the arg min operator with the character KaTeX actually emits", () => {
    // KaTeX renders \argmin (a KaTeX built-in) as "arg" + "min" joined by a
    // thin space (U+2009) inside the MathML <mi>, not an ASCII space -
    // confirmed by inspecting the built output byte-for-byte. This is a
    // rendering-fidelity check only; it is not evidence that our custom
    // macro map is wired in, since \argmin works identically with
    // katex-macros.ts deleted entirely.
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
