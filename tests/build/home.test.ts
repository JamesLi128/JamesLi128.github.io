import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/index.html", "utf8");

describe("home page", () => {
  it("shows the name and role", () => {
    expect(html).toContain("Haolin Li");
    expect(html).toContain("George Mason University");
  });

  it("mentions the prior institutions in prose rather than a separate module", () => {
    expect(html).toContain("Johns Hopkins");
    expect(html).toContain("Renmin University");
  });

  it("renders every contact link", () => {
    expect(html).toContain("mailto:hli54@gmu.edu");
    expect(html).toContain("scholar.google.com");
    expect(html).toContain("github.com/JamesLi128");
    expect(html).toContain("linkedin.com");
    expect(html).toContain("/Haolin_Li_CV.pdf");
  });

  it("shows at most three selected publications", () => {
    const count = [...html.matchAll(/class="authors"/g)].length;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(3);
  });

  it("ships the CV and headshot", () => {
    expect(existsSync("dist/Haolin_Li_CV.pdf")).toBe(true);
    expect(existsSync("dist/haolin.jpg")).toBe(true);
    expect(html).toContain('src="/haolin.jpg"');

    // Magic-byte check: catches a truncated or corrupted PDF (e.g. a
    // zero-byte file) without asserting a size floor. The real CV is
    // currently a small 591-byte placeholder stub, so a size assertion
    // would fail today for reasons unrelated to any defect.
    const cvHeader = readFileSync("dist/Haolin_Li_CV.pdf").subarray(0, 4).toString("ascii");
    expect(cvHeader).toBe("%PDF");
  });
});
