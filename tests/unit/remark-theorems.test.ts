import rehypeStringify from "rehype-stringify";
import remarkDirective from "remark-directive";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import { remarkTheorems } from "../../src/plugins/remark-theorems";

async function render(markdown: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkDirective)
    .use(remarkTheorems)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(markdown);
  return String(file);
}

describe("remarkTheorems", () => {
  it("wraps a theorem in a classed div with a head", async () => {
    const html = await render(":::theorem\nBody text.\n:::\n");
    expect(html).toContain('<div class="thm thm-theorem">');
    expect(html).toContain('<div class="thm-head" data-kind="Theorem">');
    expect(html).toContain("Body text.");
  });

  it("renders an optional label as emphasised text in the head", async () => {
    const html = await render(":::theorem[Convergence of SGD]\nBody.\n:::\n");
    expect(html).toContain("<em>(Convergence of SGD)</em>");
    expect(html).not.toContain("<p>Convergence of SGD</p>");
  });

  it("passes a directive id through as an anchor", async () => {
    const html = await render(":::theorem{#thm-main}\nBody.\n:::\n");
    expect(html).toContain('id="thm-main"');
  });

  it("marks proofs with their own class and kind", async () => {
    const html = await render(":::proof\nImmediate.\n:::\n");
    expect(html).toContain('<div class="thm thm-proof">');
    expect(html).toContain('data-kind="Proof"');
  });

  it("supports every documented kind", async () => {
    for (const [kind, title] of [
      ["theorem", "Theorem"],
      ["lemma", "Lemma"],
      ["proposition", "Proposition"],
      ["corollary", "Corollary"],
      ["definition", "Definition"],
      ["remark", "Remark"],
      ["proof", "Proof"],
    ] as const) {
      const html = await render(`:::${kind}\nBody.\n:::\n`);
      expect(html).toContain(`thm-${kind}`);
      expect(html).toContain(`data-kind="${title}"`);
    }
  });

  it("leaves unrecognised container directives alone", async () => {
    const html = await render(":::note\nBody.\n:::\n");
    expect(html).not.toContain("thm-head");
    expect(html).not.toContain("thm-note");
  });

  it("preserves nested markdown inside the body", async () => {
    const html = await render(":::lemma\nA **bold** claim.\n:::\n");
    expect(html).toContain("<strong>bold</strong>");
  });
});
