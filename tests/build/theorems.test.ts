import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/dev/math-test/index.html", "utf8");

// Astro/Lightning CSS inlines a page's own small stylesheets as a <style>
// tag in <head> and only extracts larger, shared CSS (KaTeX, fonts, theme)
// to an external hashed file under dist/_astro/*.css. Confirmed by
// inspecting the actual build output: prose.css (which carries the .thm
// rules) came back inlined, not linked, while Base.*.css held only
// KaTeX/shiki/theme rules. Concatenating both sources makes this test
// resilient to Astro's inlining threshold moving the rules between the two
// in a future build, without guessing which one it will be.
function pageCss(): string {
  const inline = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const hrefs = [...html.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1]);
  const external = hrefs.map((href) => readFileSync(`dist${href}`, "utf8")).join("\n");
  return `${inline}\n${external}`;
}

describe("theorem environments in a built page", () => {
  it("emits theorem blocks in document order", () => {
    const kinds = [...html.matchAll(/class="thm thm-(\w+)"/g)].map((m) => m[1]);
    expect(kinds).toEqual(["definition", "theorem", "lemma", "proof"]);
  });

  it("keeps the directive id as a linkable anchor", () => {
    expect(html).toContain('id="thm-sgd"');
  });

  it("renders math inside a theorem body", () => {
    const block = html.split('class="thm thm-theorem"')[1];
    expect(block).toContain('class="katex"');
  });

  it("leaves no raw directive syntax in the output", () => {
    expect(html).not.toContain(":::");
  });

  it("defines a single shared counter that numbered kinds increment and proof does not", () => {
    const css = pageCss();

    // Minified emitted form (verified against the actual dist output):
    // ".thm-theorem,.thm-lemma,.thm-proposition,.thm-corollary,.thm-definition,
    //  .thm-remark{counter-increment:thm}" -- one declaration, one shared
    // counter name, shorthand-merged selector list. Lightning CSS drops the
    // space after the colon, so match the colon form directly rather than
    // guessing at whitespace.
    expect(css).toContain("counter-increment:thm");
    expect(css).toMatch(/counter\(thm\)/);

    // There must be exactly one `counter-increment:thm` declaration in the
    // page CSS (a single shared counter, not one per kind).
    const incrementDecls = [...css.matchAll(/counter-increment:thm\b/g)];
    expect(incrementDecls).toHaveLength(1);

    // The selector list carrying that declaration must include all six
    // numbered kinds and must NOT include thm-proof.
    const rule = css.match(/([^{}]+)\{counter-increment:thm\}/);
    expect(rule).not.toBeNull();
    const selectors = rule![1];
    for (const kind of ["theorem", "lemma", "proposition", "corollary", "definition", "remark"]) {
      expect(selectors).toContain(`.thm-${kind}`);
    }
    expect(selectors).not.toContain(".thm-proof");
  });
});
