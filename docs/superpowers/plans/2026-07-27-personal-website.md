# Personal Academic Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Haolin Li's personal academic website — intro page, publications, and a math-heavy markdown blog — as a static Astro site deployed to GitHub Pages at `https://jamesli128.github.io`.

**Architecture:** Astro 5 generates fully static HTML at build time. Markdown blog posts live one-file-per-post in a content collection with a Zod-validated schema. Math is typeset at build time by KaTeX, so no math JavaScript reaches the browser. Theorem environments are authored as markdown directives, transformed by a local remark plugin into semantic HTML, and numbered by a CSS counter. The only client JavaScript is the theme toggle.

**Tech Stack:** Astro 5, TypeScript, Vitest, remark-math, rehype-katex, remark-directive, unified/unist-util-visit, @astrojs/rss, @astrojs/sitemap, Fontsource variable fonts, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-07-27-personal-website-design.md`

## Global Constraints

- Working directory is `~/Documents/JamesLi128.github.io`. Git is already initialized on branch `main` with one commit containing the spec.
- Node 22. npm (not pnpm or yarn) — a `package-lock.json` is required for CI `npm ci`.
- Site URL is `https://jamesli128.github.io` with **no base path**. Never introduce a `base` config value.
- No UI framework. No Tailwind. No CSS-in-JS. Styling is hand-written CSS with custom properties.
- The only JavaScript shipped to the browser is the theme toggle and the pre-paint theme script. Any other client-side script is a plan violation.
- **No literal colour values in any `.css` file or `<style>` block except `src/styles/tokens.css`.** Every other stylesheet references `var(--token)`. Standalone SVG assets under `public/` are exempt — they are images, not stylesheets.
- Math renders at build time. No client-side KaTeX or MathJax.
- Third-party assets (fonts, KaTeX CSS and fonts) are self-hosted through the bundler. No CDN `<link>` tags.
- Theorem numbering uses one shared CSS counter across all numbered kinds, matching `amsthm` default behaviour.
- Commit after every task. Conventional-commit prefixes (`feat:`, `test:`, `chore:`, `fix:`).
- Placeholder values are intentional and must be left as written: Google Scholar URL, LinkedIn URL, and the headshot placeholder at `public/haolin.svg`.

---

## File Structure

| Path | Responsibility |
|---|---|
| `astro.config.ts` | Astro config: site URL, integrations, markdown pipeline wiring |
| `src/lib/site.ts` | Site metadata and outbound links. Single source for name, email, profile URLs |
| `src/lib/posts.ts` | Blog collection access and date formatting. Kept out of `site.ts` so metadata stays data-only |
| `src/lib/katex-macros.ts` | KaTeX macro definitions. Sole input to the renderer's macro config |
| `src/plugins/remark-theorems.ts` | Directive → HTML transform for theorem environments. Depends only on mdast types |
| `src/data/publications.ts` | Publication records and their type. Data only, no rendering |
| `src/content.config.ts` | Blog collection loader and Zod frontmatter schema |
| `src/content/blog/*.md` | Blog posts, one file per post |
| `src/styles/tokens.css` | The only file defining colour, spacing, and type-scale values |
| `src/styles/global.css` | Reset, element defaults, layout primitives |
| `src/styles/prose.css` | Long-form article typography, theorem blocks, KaTeX overrides |
| `src/layouts/Base.astro` | HTML shell: head, nav, footer, theme script |
| `src/layouts/Prose.astro` | Base plus a `.prose` article wrapper. Used by standalone markdown pages |
| `src/layouts/Post.astro` | Blog post chrome: title, date, table of contents |
| `src/components/BaseHead.astro` | Meta tags, Open Graph, canonical URL, font and KaTeX CSS imports |
| `src/components/Nav.astro` | Site navigation |
| `src/components/ThemeToggle.astro` | Light/dark toggle button and its script |
| `src/components/Footer.astro` | Footer |
| `src/components/PublicationItem.astro` | One publication row |
| `src/components/PostRow.astro` | One blog index row |
| `src/components/TableOfContents.astro` | Margin TOC built from heading data |
| `src/pages/index.astro` | Home |
| `src/pages/publications.astro` | Publication list |
| `src/pages/blog/index.astro` | Blog index |
| `src/pages/blog/[...slug].astro` | Blog post route |
| `src/pages/dev/math-test.md` | Unlinked fixture page exercising the full math and theorem pipeline |
| `src/pages/rss.xml.ts` | RSS feed |
| `src/pages/404.astro` | Not found |
| `tests/unit/remark-theorems.test.ts` | Plugin unit tests |
| `tests/build/*.test.ts` | Assertions against built HTML in `dist/` |
| `.github/workflows/deploy.yml` | CI build, test, and Pages deploy |

---

## Task 1: Project scaffold and toolchain

**Files:**
- Create: `package.json`, `astro.config.ts`, `tsconfig.json`, `.gitignore` (already exists, verify), `src/pages/index.astro`
- Create: `vitest.config.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: an `npm run build` that emits `dist/`, an `npm run check` that type-checks, and an `npm run test:unit` that runs Vitest. Later tasks rely on `astro.config.ts` existing as a **TypeScript** config that can import local `.ts` modules.

- [ ] **Step 1: Create the Astro project in place**

The directory already contains `.git` and `docs/`, so scaffold non-interactively into the current directory:

```bash
cd ~/Documents/JamesLi128.github.io
npm create astro@latest . -- --template minimal --no-install --no-git --typescript strict --skip-houston
```

If the command refuses because the directory is non-empty, answer/force with `--yes`. Verify afterwards that `docs/` and `.git/` still exist — if the scaffolder removed them, restore with `git checkout -- docs` and re-verify `git log` shows the spec commit.

- [ ] **Step 2: Install runtime and dev dependencies**

```bash
npm install remark-math rehype-katex remark-directive unist-util-visit mdast-util-to-string katex @astrojs/rss @astrojs/sitemap @fontsource-variable/source-serif-4 @fontsource-variable/inter @fontsource-variable/jetbrains-mono
npm install -D vitest unified remark-parse remark-rehype rehype-stringify @types/mdast @types/hast
```

- [ ] **Step 3: Replace the generated config with a TypeScript config**

Delete `astro.config.mjs` if the scaffolder created one, then create `astro.config.ts`:

```ts
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://jamesli128.github.io",
});
```

- [ ] **Step 4: Add npm scripts**

Edit `package.json` so the `scripts` block reads exactly:

```json
{
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "check": "astro check",
  "test:unit": "vitest run tests/unit",
  "test:build": "astro build && vitest run tests/build",
  "test": "npm run check && npm run test:unit && npm run test:build"
}
```

- [ ] **Step 5: Create the Vitest config**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
```

- [ ] **Step 6: Verify the toolchain**

```bash
npm run build && npm run check
```

Expected: build writes `dist/index.html`; `astro check` reports 0 errors. If `astro check` complains that `@astrojs/check` is missing, run `npx astro add check --yes` and re-run.

- [ ] **Step 7: Prove the TypeScript config can import local TS modules**

This is the one scaffold risk worth eliminating now, because Tasks 3 and 4 depend on it. Create `src/lib/site.ts`:

```ts
export const site = {
  name: "Haolin Li",
  role: "PhD student, Computational Sciences and Informatics",
  affiliation: "George Mason University",
  url: "https://jamesli128.github.io",
  description:
    "PhD student at George Mason University working on federated continual learning and distributionally robust optimization.",
  email: "hli54@gmu.edu",
  photo: "/haolin.svg",
  links: {
    scholar: "https://scholar.google.com/citations?user=PLACEHOLDER",
    github: "https://github.com/JamesLi128",
    linkedin: "https://www.linkedin.com/in/PLACEHOLDER",
    cv: "/Haolin_Li_CV.pdf",
  },
} as const;
```

`photo` is referenced rather than hardcoded so swapping the placeholder for a real
headshot is a one-line change in this file.

Then temporarily import it in `astro.config.ts`:

```ts
import { defineConfig } from "astro/config";
import { site } from "./src/lib/site";

export default defineConfig({
  site: site.url,
});
```

- [ ] **Step 8: Verify the build still succeeds with the TS import**

```bash
npm run build
```

Expected: PASS. If it fails to resolve `./src/lib/site`, change the import specifier to `./src/lib/site.ts` and rebuild. Record whichever form works — Tasks 3 and 4 must use the same style.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore: scaffold Astro project and toolchain"
```

---

## Task 2: Design tokens, base layout, and theme switching

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Create: `src/components/BaseHead.astro`, `src/components/Nav.astro`, `src/components/ThemeToggle.astro`, `src/components/Footer.astro`
- Create: `src/layouts/Base.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/build/theme.test.ts`

**Interfaces:**
- Consumes: `site` from `src/lib/site.ts` (Task 1).
- Produces: `Base.astro` accepting props `{ title: string; description?: string; ogType?: "website" | "article" }` and a default `<slot />`. All later pages wrap their content in it. Tokens listed in Step 1 are the vocabulary every later stylesheet uses.

- [ ] **Step 1: Write the design tokens**

Create `src/styles/tokens.css`. This is the only file in the project permitted to contain literal colour values.

```css
:root {
  --bg: #fbfaf8;
  --surface: #ffffff;
  --ink: #1a1a18;
  --ink-muted: #6b6a66;
  --ink-faint: #93918a;
  --rule: #e4e1da;
  --rule-strong: #cfccc3;
  --accent: #1f5c8c;
  --accent-hover: #154768;
  --selection: #dce8f2;

  --font-serif: "Source Serif 4 Variable", Georgia, serif;
  --font-sans: "Inter Variable", system-ui, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, monospace;

  --fs-xs: 0.8125rem;
  --fs-sm: 0.9375rem;
  --fs-base: 1.0625rem;
  --fs-lg: 1.375rem;
  --fs-xl: 1.75rem;
  --fs-2xl: 2.25rem;

  --w-prose: 42rem;
  --w-page: 60rem;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
}

:root[data-theme="dark"] {
  --bg: #121211;
  --surface: #191918;
  --ink: #e8e6e0;
  --ink-muted: #9c9a93;
  --ink-faint: #6e6c66;
  --rule: #2b2b28;
  --rule-strong: #3d3c38;
  --accent: #7fb2dd;
  --accent-hover: #a3c9e8;
  --selection: #23384a;
}
```

- [ ] **Step 2: Write the global stylesheet**

Create `src/styles/global.css`:

```css
@import "./tokens.css";

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: var(--fs-base);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

::selection {
  background: var(--selection);
}

a {
  color: var(--accent);
  text-decoration-thickness: 1px;
  text-underline-offset: 0.15em;
}

a:hover {
  color: var(--accent-hover);
}

h1,
h2,
h3 {
  font-family: var(--font-serif);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.page {
  max-width: var(--w-page);
  margin: 0 auto;
  padding: 0 var(--space-6);
}

.rule {
  border: 0;
  border-top: 1px solid var(--rule);
}

.mono {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
```

- [ ] **Step 3: Write the head component**

Create `src/components/BaseHead.astro`:

```astro
---
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "katex/dist/katex.min.css";
import "../styles/global.css";
import { site } from "../lib/site";

interface Props {
  title: string;
  description?: string;
  ogType?: "website" | "article";
}

const { title, description = site.description, ogType = "website" } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site);
---

<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>{title}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
<meta property="og:type" content={ogType} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:url" content={canonical} />
<meta name="twitter:card" content="summary" />
<link rel="alternate" type="application/rss+xml" title={site.name} href="/rss.xml" />
```

- [ ] **Step 4: Write the theme toggle**

Create `src/components/ThemeToggle.astro`. The button reflects state through `aria-label`, and the script is the only client JavaScript in the project besides the pre-paint script.

```astro
<button id="theme-toggle" type="button" aria-label="Switch colour theme">
  <span aria-hidden="true" data-icon-light>Light</span>
  <span aria-hidden="true" data-icon-dark>Dark</span>
</button>

<style>
  button {
    background: none;
    border: 1px solid var(--rule);
    border-radius: 4px;
    color: var(--ink-muted);
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    padding: var(--space-1) var(--space-2);
  }
  button:hover {
    border-color: var(--rule-strong);
    color: var(--ink);
  }
  :global(:root[data-theme="light"]) [data-icon-dark],
  :global(:root[data-theme="dark"]) [data-icon-light] {
    display: none;
  }
</style>

<script>
  const button = document.getElementById("theme-toggle");
  button?.addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  });
</script>
```

- [ ] **Step 5: Write the navigation**

Create `src/components/Nav.astro`:

```astro
---
import ThemeToggle from "./ThemeToggle.astro";
import { site } from "../lib/site";

const path = Astro.url.pathname;
const links = [
  { href: "/", label: "About" },
  { href: "/publications", label: "Publications" },
  { href: "/blog", label: "Writing" },
];
const isCurrent = (href: string) =>
  href === "/" ? path === "/" : path.startsWith(href);
---

<nav>
  <a class="brand" href="/">{site.name}</a>
  <div class="links">
    {
      links.map((link) => (
        <a href={link.href} aria-current={isCurrent(link.href) ? "page" : undefined}>
          {link.label}
        </a>
      ))
    }
    <a href={site.links.cv}>CV</a>
    <ThemeToggle />
  </div>
</nav>

<style>
  nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-6);
    padding: var(--space-6) 0;
    border-bottom: 1px solid var(--rule);
    flex-wrap: wrap;
  }
  .brand {
    font-family: var(--font-serif);
    font-size: var(--fs-lg);
    color: var(--ink);
    text-decoration: none;
  }
  .links {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    font-size: var(--fs-sm);
  }
  .links a {
    color: var(--ink-muted);
    text-decoration: none;
  }
  .links a:hover,
  .links a[aria-current="page"] {
    color: var(--ink);
  }
  .links a[aria-current="page"] {
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }
</style>
```

- [ ] **Step 6: Write the footer**

Create `src/components/Footer.astro`:

```astro
---
const year = new Date().getFullYear();
---

<footer>
  <span class="mono">© {year} Haolin Li</span>
  <a class="mono" href="/rss.xml">RSS</a>
</footer>

<style>
  footer {
    display: flex;
    justify-content: space-between;
    margin-top: var(--space-16);
    padding: var(--space-6) 0;
    border-top: 1px solid var(--rule);
  }
  footer a {
    color: var(--ink-faint);
    text-decoration: none;
  }
  footer a:hover {
    color: var(--accent);
  }
</style>
```

- [ ] **Step 7: Write the base layout**

Create `src/layouts/Base.astro`. The inline theme script must be the first thing in `<head>` so the theme is applied before first paint.

```astro
---
import BaseHead from "../components/BaseHead.astro";
import Nav from "../components/Nav.astro";
import Footer from "../components/Footer.astro";

interface Props {
  title: string;
  description?: string;
  ogType?: "website" | "article";
}

const { title, description, ogType } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <script is:inline>
      (() => {
        const stored = localStorage.getItem("theme");
        const system = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
        document.documentElement.dataset.theme = stored ?? system;
      })();
    </script>
    <BaseHead title={title} description={description} ogType={ogType} />
  </head>
  <body>
    <div class="page">
      <Nav />
      <main><slot /></main>
      <Footer />
    </div>
  </body>
</html>
```

- [ ] **Step 8: Put a placeholder home page in place**

Replace `src/pages/index.astro` with:

```astro
---
import Base from "../layouts/Base.astro";
import { site } from "../lib/site";
---

<Base title={site.name}>
  <h1>{site.name}</h1>
</Base>
```

- [ ] **Step 9: Write the failing build test**

Create `tests/build/theme.test.ts`:

```ts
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
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--ink");
  });
});
```

- [ ] **Step 10: Run the test to verify it fails, then passes**

```bash
npm run test:build
```

Expected on a clean checkout before Steps 1–8: FAIL. After Steps 1–8: PASS, 3 tests. If the stylesheet-order assertion fails, confirm the inline `<script is:inline>` sits above `<BaseHead />` in `Base.astro`.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: design tokens, base layout, and theme switching"
```

---

## Task 3: Build-time math rendering

**Files:**
- Create: `src/lib/katex-macros.ts`, `src/layouts/Prose.astro`, `src/styles/prose.css`, `src/pages/dev/math-test.md`
- Modify: `astro.config.ts`
- Test: `tests/build/math.test.ts`

**Interfaces:**
- Consumes: `Base.astro` (Task 2).
- Produces: `katexMacros` — a `Record<string, string>` exported from `src/lib/katex-macros.ts`, passed to `rehype-katex`. `Prose.astro` accepts frontmatter props `{ title: string; description?: string }` and wraps `<slot />` in `<article class="prose">`. Task 4 adds theorem styles to `src/styles/prose.css`; Task 5 reuses `.prose`.

- [ ] **Step 1: Define the shared macros**

Create `src/lib/katex-macros.ts`:

```ts
export const katexMacros: Record<string, string> = {
  "\\R": "\\mathbb{R}",
  "\\N": "\\mathbb{N}",
  "\\Z": "\\mathbb{Z}",
  "\\E": "\\mathbb{E}",
  "\\P": "\\mathbb{P}",
  "\\1": "\\mathbf{1}",
  "\\norm": "\\left\\lVert #1 \\right\\rVert",
  "\\abs": "\\left\\lvert #1 \\right\\rvert",
  "\\inner": "\\left\\langle #1, #2 \\right\\rangle",
  "\\argmin": "\\operatorname*{arg\\,min}",
  "\\argmax": "\\operatorname*{arg\\,max}",
  "\\Tr": "\\operatorname{Tr}",
  "\\Var": "\\operatorname{Var}",
  "\\Cov": "\\operatorname{Cov}",
  "\\eps": "\\varepsilon",
};
```

Note: KaTeX infers macro arity from the highest `#n` used, so `\norm` takes one argument and `\inner` takes two without further declaration.

- [ ] **Step 2: Wire the markdown pipeline**

Rewrite `astro.config.ts`:

```ts
import { defineConfig } from "astro/config";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { site } from "./src/lib/site";
import { katexMacros } from "./src/lib/katex-macros";

export default defineConfig({
  site: site.url,
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      [
        rehypeKatex,
        {
          macros: katexMacros,
          throwOnError: false,
          strict: "ignore",
          trust: false,
        },
      ],
    ],
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
```

Use whichever import-specifier style Task 1 Step 8 established.

- [ ] **Step 3: Write the prose stylesheet**

Create `src/styles/prose.css`:

```css
.prose {
  max-width: var(--w-prose);
  font-family: var(--font-serif);
  font-size: var(--fs-base);
  line-height: 1.7;
}

.prose h2 {
  font-size: var(--fs-xl);
  margin: var(--space-12) 0 var(--space-3);
}

.prose h3 {
  font-size: var(--fs-lg);
  margin: var(--space-8) 0 var(--space-2);
}

.prose p {
  margin: 0 0 var(--space-4);
}

.prose blockquote {
  margin: var(--space-6) 0;
  padding-left: var(--space-4);
  border-left: 2px solid var(--rule-strong);
  color: var(--ink-muted);
  font-style: italic;
}

.prose code {
  font-family: var(--font-mono);
  font-size: 0.9em;
}

.prose pre {
  padding: var(--space-4);
  border: 1px solid var(--rule);
  border-radius: 4px;
  overflow-x: auto;
  font-size: var(--fs-sm);
}

.prose img {
  max-width: 100%;
  height: auto;
}

.prose :where(.katex-display) {
  overflow-x: auto;
  overflow-y: hidden;
  padding: var(--space-2) 0;
}

:root[data-theme="dark"] .astro-code,
:root[data-theme="dark"] .astro-code span {
  color: var(--shiki-dark) !important;
  background-color: var(--shiki-dark-bg) !important;
  font-style: var(--shiki-dark-font-style) !important;
  font-weight: var(--shiki-dark-font-weight) !important;
  text-decoration: var(--shiki-dark-text-decoration) !important;
}
```

- [ ] **Step 4: Write the prose layout**

Create `src/layouts/Prose.astro`:

```astro
---
import Base from "./Base.astro";
import "../styles/prose.css";

interface Props {
  title: string;
  description?: string;
}

const { title, description } = Astro.props;
---

<Base title={title} description={description}>
  <article class="prose">
    <slot />
  </article>
</Base>
```

- [ ] **Step 5: Write the fixture page**

Create `src/pages/dev/math-test.md`. This page is never linked from the site; it exists so the pipeline is exercised by tests and so macros can be eyeballed in a browser. Task 4 extends it.

```markdown
---
layout: ../../layouts/Prose.astro
title: Math rendering test
---

# Math rendering test

Inline math: the risk $R(f) = \E[\ell(f(X), Y)]$ over $x \in \R^d$.

A macro with an argument: $\norm{x}_2 \le \abs{c} \cdot \inner{u}{v}$.

Display math:

$$
\argmin_{\theta \in \Theta} \; \frac{1}{n} \sum_{i=1}^{n} \ell(f_\theta(x_i), y_i) + \lambda \norm{\theta}^2
$$

An aligned environment:

$$
\begin{aligned}
\E[\norm{\nabla f(x_t)}^2] &\le \frac{2(f(x_0) - f^\star)}{\eta T} + \eta L \sigma^2 \\
&\le \eps
\end{aligned}
$$

A code block:

```python
def sgd_step(theta, grad, lr):
    return theta - lr * grad
```
```

- [ ] **Step 6: Write the failing test**

Create `tests/build/math.test.ts`:

```ts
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
    expect(html).not.toContain("\\argmin");
    expect(html).not.toContain("\\norm");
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
```

- [ ] **Step 7: Run the test**

```bash
npm run test:build
```

Expected: PASS, 10 tests total across both build test files.

If the `arg min` assertion fails, open `dist/dev/math-test/index.html`, find the rendered `\argmin` output, and replace the expected string with the exact character KaTeX emits between "arg" and "min" — it is a thin space, but confirm rather than guess.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: build-time KaTeX math rendering with shared macros"
```

---

## Task 4: Theorem environments

**Files:**
- Create: `src/plugins/remark-theorems.ts`
- Modify: `astro.config.ts`, `src/styles/prose.css`, `src/pages/dev/math-test.md`
- Test: `tests/unit/remark-theorems.test.ts`, `tests/build/theorems.test.ts`

**Interfaces:**
- Consumes: the markdown pipeline from Task 3.
- Produces: `remarkTheorems` — a zero-argument remark plugin exported from `src/plugins/remark-theorems.ts`, registered **after** `remarkDirective` and **after** `remarkMath` in `astro.config.ts`. It emits `<div class="thm thm-KIND">` whose first child is `<div class="thm-head" data-kind="Title">`.

- [ ] **Step 1: Write the failing unit tests**

Create `tests/unit/remark-theorems.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the tests to verify they fail**

```bash
npm run test:unit
```

Expected: FAIL — cannot resolve `../../src/plugins/remark-theorems`.

- [ ] **Step 3: Implement the plugin**

Create `src/plugins/remark-theorems.ts`:

```ts
import { toString } from "mdast-util-to-string";
import type { Paragraph, Root } from "mdast";
import { visit } from "unist-util-visit";

const TITLES: Record<string, string> = {
  theorem: "Theorem",
  lemma: "Lemma",
  proposition: "Proposition",
  corollary: "Corollary",
  definition: "Definition",
  remark: "Remark",
  proof: "Proof",
};

export function remarkTheorems() {
  return (tree: Root): void => {
    visit(tree, (node) => {
      if (node.type !== "containerDirective") return;

      const directive = node as typeof node & {
        name: string;
        attributes?: Record<string, string | null | undefined>;
        children: Paragraph[];
      };

      const title = TITLES[directive.name];
      if (!title) return;

      let label: string | undefined;
      const first = directive.children[0];
      if (first?.type === "paragraph" && first.data?.directiveLabel) {
        label = toString(first);
        directive.children.shift();
      }

      const id = directive.attributes?.id;

      const head: Paragraph = {
        type: "paragraph",
        data: {
          hName: "div",
          hProperties: { className: ["thm-head"], "data-kind": title },
        },
        children: label
          ? [{ type: "emphasis", children: [{ type: "text", value: `(${label})` }] }]
          : [],
      };

      directive.children.unshift(head);

      directive.data = {
        ...directive.data,
        hName: "div",
        hProperties: {
          className: ["thm", `thm-${directive.name}`],
          ...(id ? { id } : {}),
        },
      };
    });
  };
}
```

- [ ] **Step 4: Run the unit tests to verify they pass**

```bash
npm run test:unit
```

Expected: PASS, 7 tests.

- [ ] **Step 5: Register the plugin**

In `astro.config.ts`, add the imports and extend `remarkPlugins`. Order matters: `remarkDirective` must parse the `:::` syntax before `remarkTheorems` transforms it.

```ts
import remarkDirective from "remark-directive";
import { remarkTheorems } from "./src/plugins/remark-theorems";
```

```ts
    remarkPlugins: [remarkMath, remarkDirective, remarkTheorems],
```

- [ ] **Step 6: Style the theorem blocks**

Append to `src/styles/prose.css`. One shared counter across all numbered kinds reproduces `amsthm`'s default behaviour; `proof` neither increments nor prints a number.

```css
.prose {
  counter-reset: thm;
}

.thm {
  margin: var(--space-6) 0;
  padding-left: var(--space-4);
  border-left: 2px solid var(--rule-strong);
}

.thm-theorem,
.thm-lemma,
.thm-proposition,
.thm-corollary,
.thm-definition,
.thm-remark {
  counter-increment: thm;
}

.thm-head {
  font-family: var(--font-sans);
  font-size: var(--fs-sm);
  font-weight: 600;
  letter-spacing: 0.01em;
  margin-bottom: var(--space-2);
}

.thm-head::before {
  content: attr(data-kind) " " counter(thm) ".";
  margin-right: 0.4ch;
}

.thm-proof .thm-head::before {
  content: attr(data-kind) ".";
}

.thm-head em {
  font-weight: 400;
  color: var(--ink-muted);
}

.thm-theorem,
.thm-proposition,
.thm-lemma,
.thm-corollary {
  font-style: italic;
}

.thm-proof {
  border-left-color: var(--rule);
  color: var(--ink-muted);
}

.thm-proof > :last-child::after {
  content: " ∎";
}

.thm > :last-child {
  margin-bottom: 0;
}
```

- [ ] **Step 7: Extend the fixture page**

Append to `src/pages/dev/math-test.md`:

```markdown
## Theorem environments

:::definition[Smoothness]
A function $f$ is $L$-smooth if $\norm{\nabla f(x) - \nabla f(y)} \le L \norm{x - y}$.
:::

:::theorem[Convergence of SGD]{#thm-sgd}
Under $L$-smoothness and bounded variance $\sigma^2$, SGD with step size $\eta$ satisfies
$\E[\norm{\nabla f(x_T)}^2] \le \eps$.
:::

:::lemma
Every convergent sequence is bounded.
:::

:::proof
Immediate from the descent lemma.
:::
```

- [ ] **Step 8: Write the failing build test**

Create `tests/build/theorems.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/dev/math-test/index.html", "utf8");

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

  it("defines a single shared counter for numbered kinds", () => {
    const cssHref = html.match(/href="(\/_astro\/[^"]+\.css)"/)?.[1];
    const css = readFileSync(`dist${cssHref}`, "utf8");
    expect(css).toContain("counter-increment:thm");
    expect(css).toMatch(/counter\(thm\)/);
  });
});
```

The counter assertion checks minified CSS, which drops the space after the colon. If it fails, print the surrounding CSS and match the exact emitted form.

- [ ] **Step 9: Run the full test suite**

```bash
npm test
```

Expected: `astro check` 0 errors, 7 unit tests pass, 15 build tests pass.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: theorem environments via remark directives with shared numbering"
```

---

## Task 5: Blog collection, index, and post pages

**Files:**
- Create: `src/content.config.ts`, `src/lib/posts.ts`, `src/content/blog/web-development-with-ai.md`
- Create: `src/components/PostRow.astro`, `src/components/TableOfContents.astro`, `src/layouts/Post.astro`
- Create: `src/pages/blog/index.astro`, `src/pages/blog/[...slug].astro`
- Test: `tests/build/blog.test.ts`

**Interfaces:**
- Consumes: `Prose.astro` styles (Task 3), theorem styles (Task 4).
- Produces: `src/lib/posts.ts` exporting `getPublishedPosts()` and `formatDate(date)`, plus the `blog` collection with schema `{ title: string; date: Date; description: string; draft: boolean }`. Task 7 (home) and Task 8 (RSS) both call `getCollection("blog")` and rely on `entry.id` being the filename slug and on drafts being filtered by the caller.

- [ ] **Step 1: Define the collection schema**

Create `src/content.config.ts`:

```ts
import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

- [ ] **Step 2: Add a shared helper for published posts**

Create `src/lib/posts.ts`. This is a separate module from `site.ts` — the spec's module
boundaries make `site.ts` metadata-only, so collection access lives on its own.

```ts
import { getCollection, type CollectionEntry } from "astro:content";

export async function getPublishedPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
```

- [ ] **Step 3: Migrate the existing post**

Extract the body from the old repository and write it as markdown. Run from the new project directory:

```bash
git --git-dir=$HOME/Documents/Haolin-Li/.git show origin/master:src/assets/blogs/blog1.js > /tmp/blog1.js
```

Create `src/content/blog/web-development-with-ai.md` with this frontmatter, then paste the body from `/tmp/blog1.js` — everything between the opening backtick after `content:` and the closing backtick, with the leading `# AI is cool, but not enough` heading removed (the layout renders the title).

```markdown
---
title: Web Development with AI
date: 2025-08-26
description: How this site was built with AI assistance, where AI fell short, and what that says about the tools.
---
```

Convert nothing else — the source is already markdown. Delete `/tmp/blog1.js` afterwards. Do not migrate `blog2.js` or `blog3.js`; they are scaffold filler.

- [ ] **Step 4: Write the table of contents component**

Create `src/components/TableOfContents.astro`:

```astro
---
import type { MarkdownHeading } from "astro";

interface Props {
  headings: MarkdownHeading[];
}

const { headings } = Astro.props;
const entries = headings.filter((h) => h.depth === 2 || h.depth === 3);
---

{
  entries.length > 1 && (
    <nav class="toc" aria-label="On this page">
      <ul>
        {entries.map((heading) => (
          <li data-depth={heading.depth}>
            <a href={`#${heading.slug}`}>{heading.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

<style>
  .toc {
    display: none;
  }
  @media (min-width: 1100px) {
    .toc {
      display: block;
      position: sticky;
      top: var(--space-8);
      grid-area: toc;
      align-self: start;
      font-family: var(--font-sans);
      font-size: var(--fs-xs);
      line-height: 1.5;
    }
    .toc ul {
      list-style: none;
      margin: 0;
      padding: 0;
      border-left: 1px solid var(--rule);
    }
    .toc li {
      padding: var(--space-1) 0 var(--space-1) var(--space-3);
    }
    .toc li[data-depth="3"] {
      padding-left: var(--space-6);
    }
    .toc a {
      color: var(--ink-muted);
      text-decoration: none;
    }
    .toc a:hover {
      color: var(--accent);
    }
  }
</style>
```

- [ ] **Step 5: Write the post layout**

Create `src/layouts/Post.astro`:

```astro
---
import type { MarkdownHeading } from "astro";
import TableOfContents from "../components/TableOfContents.astro";
import { formatDate } from "../lib/posts";
import Base from "./Base.astro";
import "../styles/prose.css";

interface Props {
  title: string;
  description: string;
  date: Date;
  headings: MarkdownHeading[];
}

const { title, description, date, headings } = Astro.props;
---

<Base title={title} description={description} ogType="article">
  <div class="post">
    <TableOfContents headings={headings} />
    <article class="prose">
      <header>
        <h1>{title}</h1>
        <time class="mono" datetime={date.toISOString()}>{formatDate(date)}</time>
      </header>
      <slot />
    </article>
  </div>
</Base>

<style>
  .post {
    display: grid;
    grid-template-areas: "article";
    padding-top: var(--space-12);
  }
  @media (min-width: 1100px) {
    .post {
      grid-template-columns: 12rem minmax(0, 1fr);
      grid-template-areas: "toc article";
      gap: var(--space-8);
    }
  }
  article {
    grid-area: article;
  }
  header {
    margin-bottom: var(--space-8);
  }
  header h1 {
    font-size: var(--fs-2xl);
    margin: 0 0 var(--space-2);
  }
</style>
```

- [ ] **Step 6: Write the post route**

Create `src/pages/blog/[...slug].astro`:

```astro
---
import type { GetStaticPaths } from "astro";
import { render } from "astro:content";
import Post from "../../layouts/Post.astro";
import { getPublishedPosts } from "../../lib/posts";

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
};

const { post } = Astro.props;
const { Content, headings } = await render(post);
---

<Post
  title={post.data.title}
  description={post.data.description}
  date={post.data.date}
  headings={headings}
>
  <Content />
</Post>
```

- [ ] **Step 7: Write the blog index row component**

Create `src/components/PostRow.astro`:

```astro
---
import { formatDate } from "../lib/posts";

interface Props {
  slug: string;
  title: string;
  description: string;
  date: Date;
}

const { slug, title, description, date } = Astro.props;
---

<li>
  <time class="mono" datetime={date.toISOString()}>{formatDate(date)}</time>
  <div>
    <a href={`/blog/${slug}`}>{title}</a>
    <p>{description}</p>
  </div>
</li>

<style>
  li {
    display: grid;
    gap: var(--space-1) var(--space-6);
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--rule);
  }
  @media (min-width: 40rem) {
    li {
      grid-template-columns: 8rem minmax(0, 1fr);
    }
  }
  time {
    padding-top: 0.3em;
  }
  a {
    font-family: var(--font-serif);
    font-size: var(--fs-lg);
    color: var(--ink);
    text-decoration: none;
  }
  a:hover {
    color: var(--accent);
  }
  p {
    margin: var(--space-1) 0 0;
    font-size: var(--fs-sm);
    color: var(--ink-muted);
  }
</style>
```

- [ ] **Step 8: Write the blog index page**

Create `src/pages/blog/index.astro`:

```astro
---
import PostRow from "../../components/PostRow.astro";
import Base from "../../layouts/Base.astro";
import { getPublishedPosts } from "../../lib/posts";

const posts = await getPublishedPosts();
const years = [...new Set(posts.map((p) => p.data.date.getUTCFullYear()))].sort(
  (a, b) => b - a,
);
---

<Base title="Writing — Haolin Li" description="Notes on machine learning, optimization, and whatever else.">
  <h1>Writing</h1>
  {
    years.map((year) => (
      <section>
        <h2 class="mono">{year}</h2>
        <ul>
          {posts
            .filter((post) => post.data.date.getUTCFullYear() === year)
            .map((post) => (
              <PostRow
                slug={post.id}
                title={post.data.title}
                description={post.data.description}
                date={post.data.date}
              />
            ))}
        </ul>
      </section>
    ))
  }
  {posts.length === 0 && <p>Nothing published yet.</p>}
</Base>

<style>
  h1 {
    font-size: var(--fs-2xl);
    margin: var(--space-12) 0 var(--space-8);
  }
  h2 {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--ink-faint);
    letter-spacing: 0.08em;
    margin: var(--space-8) 0 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
</style>
```

- [ ] **Step 9: Write the failing test**

Create `tests/build/blog.test.ts`:

```ts
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("blog", () => {
  it("builds the migrated post at its filename slug", () => {
    expect(existsSync("dist/blog/web-development-with-ai/index.html")).toBe(true);
  });

  it("lists the post on the index, grouped under its year", () => {
    const index = readFileSync("dist/blog/index.html", "utf8");
    expect(index).toContain("/blog/web-development-with-ai");
    expect(index).toContain("Web Development with AI");
    expect(index).toContain("2025");
  });

  it("renders the post title and date", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toContain("Web Development with AI");
    expect(post).toContain("Aug 26, 2025");
  });

  it("marks the post as an article for Open Graph", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toContain('property="og:type" content="article"');
  });

  it("gives headings ids so the table of contents can link to them", () => {
    const post = readFileSync("dist/blog/web-development-with-ai/index.html", "utf8");
    expect(post).toMatch(/<h2 id="[^"]+"/);
  });
});
```

- [ ] **Step 10: Run the tests**

```bash
npm test
```

Expected: PASS. If the date assertion fails, check that `formatDate` uses `timeZone: "UTC"` — without it, a date-only frontmatter value renders as the previous day in US timezones.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: markdown blog collection with index and post pages"
```

---

## Task 6: Publications

**Files:**
- Create: `src/data/publications.ts`, `src/components/PublicationItem.astro`, `src/pages/publications.astro`
- Test: `tests/build/publications.test.ts`

**Interfaces:**
- Consumes: `Base.astro` (Task 2).
- Produces: the `Publication` type and the `publications` array. Task 7 imports both to render the three most recent on the home page.

- [ ] **Step 1: Write the publication data**

Create `src/data/publications.ts`:

```ts
export type Publication = {
  title: string;
  authors: string[];
  venue: string;
  year: number;
  status?: string;
  links?: {
    arxiv?: string;
    pdf?: string;
    doi?: string;
    code?: string;
  };
};

export const AUTHOR = "Haolin Li";

export const publications: Publication[] = [
  {
    title:
      "FedGTEA: Federated Class-Incremental Learning with Gaussian Task Embedding and Alignment",
    authors: ["Haolin Li", "Hoda Bidkhori"],
    venue: "AISTATS",
    year: 2026,
    status: "Under review",
    links: { arxiv: "https://arxiv.org/abs/2510.12927" },
  },
  {
    title:
      "Graph Sampling for Scalable and Expressive Graph Neural Networks on Homophilic Graphs",
    authors: ["Haolin Li", "Haoyu Wang", "Luana Ruiz"],
    venue: "European Signal Processing Conference (EUSIPCO)",
    year: 2025,
    links: { arxiv: "https://arxiv.org/abs/2410.16593" },
  },
  {
    title: "Implementation of pretrained CNNs on cancer detection",
    authors: ["Haolin Li"],
    venue:
      "IEEE International Conference on Information Systems and Computer Aided Education (ICISCAE)",
    year: 2022,
    links: { doi: "https://ieeexplore.ieee.org/abstract/document/9927690" },
  },
];
```

- [ ] **Step 2: Write the publication row component**

Create `src/components/PublicationItem.astro`. The author's own name is emphasised automatically, so the data file needs no markup.

```astro
---
import { AUTHOR, type Publication } from "../data/publications";

interface Props {
  publication: Publication;
}

const { publication } = Astro.props;
const links = Object.entries(publication.links ?? {}) as [string, string][];
const labels: Record<string, string> = {
  arxiv: "arXiv",
  pdf: "PDF",
  doi: "DOI",
  code: "Code",
};
---

<li>
  <h3>{publication.title}</h3>
  <p class="authors">
    {
      publication.authors.map((author, index) => (
        <>
          {index > 0 && ", "}
          {author === AUTHOR ? <strong>{author}</strong> : author}
        </>
      ))
    }
  </p>
  <p class="venue">
    {publication.status && <span class="status">{publication.status}</span>}
    {publication.venue}, {publication.year}
  </p>
  {
    links.length > 0 && (
      <p class="links">
        {links.map(([kind, href]) => (
          <a class="mono" href={href}>
            {labels[kind] ?? kind}
          </a>
        ))}
      </p>
    )
  }
</li>

<style>
  li {
    padding: var(--space-6) 0;
    border-bottom: 1px solid var(--rule);
  }
  h3 {
    font-size: var(--fs-lg);
    margin: 0 0 var(--space-2);
  }
  p {
    margin: 0 0 var(--space-1);
    font-size: var(--fs-sm);
  }
  .authors {
    color: var(--ink);
  }
  .authors strong {
    font-weight: 600;
  }
  .venue {
    color: var(--ink-muted);
    font-style: italic;
  }
  .status {
    font-style: normal;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--ink-faint);
    margin-right: var(--space-2);
  }
  .links {
    display: flex;
    gap: var(--space-3);
    margin-top: var(--space-2);
  }
  .links a {
    color: var(--accent);
    text-decoration: none;
  }
  .links a:hover {
    text-decoration: underline;
  }
</style>
```

- [ ] **Step 3: Write the publications page**

Create `src/pages/publications.astro`:

```astro
---
import PublicationItem from "../components/PublicationItem.astro";
import { publications } from "../data/publications";
import Base from "../layouts/Base.astro";

const sorted = [...publications].sort((a, b) => b.year - a.year);
const years = [...new Set(sorted.map((p) => p.year))];
---

<Base
  title="Publications — Haolin Li"
  description="Publications by Haolin Li on federated learning, graph neural networks, and robust optimization."
>
  <h1>Publications</h1>
  {
    years.map((year) => (
      <section>
        <h2 class="mono">{year}</h2>
        <ul>
          {sorted
            .filter((publication) => publication.year === year)
            .map((publication) => (
              <PublicationItem publication={publication} />
            ))}
        </ul>
      </section>
    ))
  }
</Base>

<style>
  h1 {
    font-size: var(--fs-2xl);
    margin: var(--space-12) 0 var(--space-8);
  }
  h2 {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--ink-faint);
    letter-spacing: 0.08em;
    margin: var(--space-8) 0 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    max-width: var(--w-prose);
  }
</style>
```

- [ ] **Step 4: Write the failing test**

Create `tests/build/publications.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync("dist/publications/index.html", "utf8");

describe("publications page", () => {
  it("lists every publication", () => {
    expect(html).toContain("FedGTEA");
    expect(html).toContain("Graph Sampling for Scalable and Expressive");
    expect(html).toContain("Implementation of pretrained CNNs");
  });

  it("groups by year, newest first", () => {
    const years = [...html.matchAll(/<h2 class="mono"[^>]*>(\d{4})</g)].map((m) =>
      Number(m[1]),
    );
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(years[0]).toBe(2026);
  });

  it("emphasises the site owner in each author list", () => {
    expect(html).toContain("<strong>Haolin Li</strong>");
    expect(html).not.toContain("<strong>Hoda Bidkhori</strong>");
  });

  it("shows review status where present", () => {
    expect(html).toContain("Under review");
  });

  it("links out to arXiv and DOI", () => {
    expect(html).toContain("https://arxiv.org/abs/2510.12927");
    expect(html).toContain("https://arxiv.org/abs/2410.16593");
    expect(html).toContain("ieeexplore.ieee.org");
  });
});
```

- [ ] **Step 5: Run the tests**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: publications data and listing page"
```

---

## Task 7: Home page

**Files:**
- Create: `src/pages/index.astro`, `public/haolin.svg` (placeholder), `public/Haolin_Li_CV.pdf`
- Test: `tests/build/home.test.ts`

**Interfaces:**
- Consumes: `site` (Task 1), `getPublishedPosts` from `src/lib/posts.ts` (Task 5), `publications` (Task 6), `PublicationItem` and `PostRow` (Tasks 5, 6).
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Copy the CV across from the old repository**

```bash
git --git-dir=$HOME/Documents/Haolin-Li/.git show origin/master:public/Haolin_Li_CV.pdf > public/Haolin_Li_CV.pdf
```

Verify it is a valid PDF and non-trivial in size:

```bash
file public/Haolin_Li_CV.pdf && ls -l public/Haolin_Li_CV.pdf
```

Expected: reported as PDF, more than 10 KB.

- [ ] **Step 2: Create the headshot placeholder**

Ship an SVG placeholder rather than generating a binary image, so the file is valid by
construction and readable in a diff. Create `public/haolin.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="Placeholder portrait">
  <rect width="600" height="600" fill="#e4e1da"/>
  <circle cx="300" cy="235" r="95" fill="#cfccc3"/>
  <path d="M300 355c-104 0-188 72-188 161v84h376v-84c0-89-84-161-188-161z" fill="#cfccc3"/>
</svg>
```

To replace it later: drop a photo at `public/haolin.jpg` and change `photo` in
`src/lib/site.ts` to `"/haolin.jpg"`. No other file references the image path.

- [ ] **Step 3: Write the home page**

Create `src/pages/index.astro`, replacing the placeholder from Task 2.

```astro
---
import PostRow from "../components/PostRow.astro";
import PublicationItem from "../components/PublicationItem.astro";
import { publications } from "../data/publications";
import Base from "../layouts/Base.astro";
import { getPublishedPosts } from "../lib/posts";
import { site } from "../lib/site";

const posts = (await getPublishedPosts()).slice(0, 3);
const selected = [...publications].sort((a, b) => b.year - a.year).slice(0, 3);
---

<Base title={`${site.name} — ${site.affiliation}`}>
  <section class="intro">
    <img src={site.photo} alt="" width="180" height="180" />
    <div>
      <h1>{site.name}</h1>
      <p class="role">{site.role}, {site.affiliation}</p>
      <p>
        I am a PhD student at George Mason University, advised by Prof. Hoda
        Bidkhori. My research is on distributed machine learning and robust
        optimization — currently scalable and adaptive federated continual
        learning, and distributionally robust optimization.
      </p>
      <p>
        Before Mason I completed an MSE in Data Science at Johns Hopkins, where I
        was a teaching assistant for Introduction to Data Science and the PhD-level
        Machine Learning sequence, and a BSc in Mathematics and Applied Mathematics
        at Renmin University of China.
      </p>
      <p>
        I occasionally write about optimization, learning theory, and the tools I
        use — see <a href="/blog">writing</a>.
      </p>
      <p class="links">
        <a href={`mailto:${site.email}`}>Email</a>
        <a href={site.links.scholar}>Google Scholar</a>
        <a href={site.links.github}>GitHub</a>
        <a href={site.links.linkedin}>LinkedIn</a>
        <a href={site.links.cv}>CV</a>
      </p>
    </div>
  </section>

  <section>
    <h2>Selected publications</h2>
    <ul>
      {selected.map((publication) => <PublicationItem publication={publication} />)}
    </ul>
    <a class="more" href="/publications">All publications →</a>
  </section>

  {
    posts.length > 0 && (
      <section>
        <h2>Recent writing</h2>
        <ul>
          {posts.map((post) => (
            <PostRow
              slug={post.id}
              title={post.data.title}
              description={post.data.description}
              date={post.data.date}
            />
          ))}
        </ul>
        <a class="more" href="/blog">All writing →</a>
      </section>
    )
  }
</Base>

<style>
  .intro {
    display: grid;
    gap: var(--space-8);
    padding: var(--space-12) 0;
    max-width: var(--w-prose);
  }
  @media (min-width: 40rem) {
    .intro {
      grid-template-columns: 180px minmax(0, 1fr);
      max-width: none;
    }
    .intro > div {
      max-width: var(--w-prose);
    }
  }
  .intro img {
    width: 180px;
    height: 180px;
    object-fit: cover;
    border-radius: 2px;
    background: var(--rule);
  }
  h1 {
    font-size: var(--fs-2xl);
    margin: 0 0 var(--space-1);
  }
  .role {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--ink-faint);
    margin: 0 0 var(--space-6);
  }
  .intro p {
    font-family: var(--font-serif);
    line-height: 1.7;
    margin: 0 0 var(--space-4);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    font-family: var(--font-sans) !important;
    font-size: var(--fs-sm);
    margin-top: var(--space-6) !important;
  }
  section h2 {
    font-size: var(--fs-lg);
    margin: var(--space-12) 0 0;
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--rule-strong);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    max-width: var(--w-prose);
  }
  .more {
    display: inline-block;
    margin-top: var(--space-4);
    font-size: var(--fs-sm);
    text-decoration: none;
  }
  .more:hover {
    text-decoration: underline;
  }
</style>
```

- [ ] **Step 4: Write the failing test**

Create `tests/build/home.test.ts`:

```ts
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
    expect(existsSync("dist/haolin.svg")).toBe(true);
    expect(html).toContain('src="/haolin.svg"');
  });
});
```

- [ ] **Step 5: Run the tests**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: home page with intro, selected publications, and recent writing"
```

---

## Task 8: RSS, sitemap, and 404

**Files:**
- Create: `src/pages/rss.xml.ts`, `src/pages/404.astro`
- Modify: `astro.config.ts`
- Test: `tests/build/feeds.test.ts`

**Interfaces:**
- Consumes: `getPublishedPosts` from `src/lib/posts.ts` (Task 5) and `site` (Task 1).
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Add the sitemap integration**

In `astro.config.ts`, add the import and integration. The filter keeps the unlinked fixture page out of the sitemap.

```ts
import sitemap from "@astrojs/sitemap";
```

```ts
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/dev/"),
    }),
  ],
```

- [ ] **Step 2: Write the RSS endpoint**

Create `src/pages/rss.xml.ts`:

```ts
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedPosts } from "../lib/posts";
import { site } from "../lib/site";

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: `${site.name} — Writing`,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/blog/${post.id}/`,
    })),
  });
}
```

- [ ] **Step 3: Write the 404 page**

Create `src/pages/404.astro`:

```astro
---
import Base from "../layouts/Base.astro";
---

<Base title="Not found — Haolin Li" description="This page does not exist.">
  <section>
    <h1>Not found</h1>
    <p>That page doesn't exist. Try <a href="/">the front page</a> or <a href="/blog">writing</a>.</p>
  </section>
</Base>

<style>
  section {
    padding: var(--space-16) 0;
    max-width: var(--w-prose);
  }
  h1 {
    font-size: var(--fs-2xl);
    margin: 0 0 var(--space-4);
  }
</style>
```

- [ ] **Step 4: Add the noindex meta for the fixture page**

The fixture page is unlinked but would otherwise be crawlable. In `src/components/BaseHead.astro`, after the `canonical` const, add:

```ts
const noindex = Astro.url.pathname.startsWith("/dev/");
```

and after the `<link rel="canonical" ...>` line, add:

```astro
{noindex && <meta name="robots" content="noindex" />}
```

- [ ] **Step 5: Write the failing test**

Create `tests/build/feeds.test.ts`:

```ts
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("feeds and error page", () => {
  it("emits an RSS feed containing published posts", () => {
    const xml = readFileSync("dist/rss.xml", "utf8");
    expect(xml).toContain("<rss");
    expect(xml).toContain("Web Development with AI");
    expect(xml).toContain("/blog/web-development-with-ai/");
  });

  it("emits a sitemap that excludes the fixture page", () => {
    expect(existsSync("dist/sitemap-index.xml")).toBe(true);
    const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
    expect(sitemap).toContain("https://jamesli128.github.io/");
    expect(sitemap).not.toContain("/dev/");
  });

  it("marks the fixture page noindex", () => {
    const html = readFileSync("dist/dev/math-test/index.html", "utf8");
    expect(html).toContain('name="robots" content="noindex"');
  });

  it("does not mark real pages noindex", () => {
    const html = readFileSync("dist/index.html", "utf8");
    expect(html).not.toContain('content="noindex"');
  });

  it("builds a 404 page", () => {
    expect(existsSync("dist/404.html")).toBe(true);
  });

  it("advertises the feed from every page", () => {
    const html = readFileSync("dist/index.html", "utf8");
    expect(html).toContain('type="application/rss+xml"');
  });
});
```

- [ ] **Step 6: Run the tests**

```bash
npm test
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: RSS feed, sitemap, and 404 page"
```

---

## Task 9: Internal link check

**Files:**
- Create: `tests/build/links.test.ts`

**Interfaces:**
- Consumes: the whole built site.
- Produces: nothing.

- [ ] **Step 1: Write the link checker test**

Create `tests/build/links.test.ts`. It walks every built HTML file, collects root-relative `href` values, and asserts each resolves to a real file in `dist/`. A renamed post slug then fails the build instead of shipping a dead link.

```ts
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
});
```

- [ ] **Step 2: Run the tests**

```bash
npm test
```

Expected: PASS. If a link to `/_astro/...` or a font file is reported broken, the asset genuinely is missing — do not loosen the checker to hide it. If `/rss.xml` is reported broken, confirm Task 8 built it.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "test: fail the build on broken internal links"
```

---

## Task 10: CI workflow and README

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`

**Interfaces:**
- Consumes: `npm test` and `npm run build` from all prior tasks.
- Produces: the workflow the post-merge deploy runs.

**Scope note:** this task writes and commits the workflow and README only. Creating the
GitHub repository, pushing, enabling Pages, and verifying the live site happen after the
final whole-branch review and the merge to `main` — see "Post-merge deploy" at the end of
this plan. **Do not run any `gh` command in this task.** Stop after Step 2 and commit.

- [ ] **Step 1: Write the workflow**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm run test:unit
      - run: npm run build
      - run: npx vitest run tests/build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: Write the README**

Create `README.md`:

````markdown
# jamesli128.github.io

Personal site — built with Astro, deployed to GitHub Pages on every push to `main`.

## Writing a post

Create one markdown file in `src/content/blog/`. The filename becomes the URL.

```markdown
---
title: Sharpness and the implicit bias of SGD
date: 2026-07-20
description: One line, shown on the blog index.
draft: false
---
```

Then `git push`. Nothing else to register.

## Math

Inline `$x^2$` and display `$$...$$`, rendered by KaTeX at build time.
Shared macros live in `src/lib/katex-macros.ts` and work in every post.

Theorem environments:

```markdown
:::theorem[Convergence of SGD]{#thm-sgd}
Statement, with math: $\E[\norm{\nabla f(x_T)}^2] \le \eps$.
:::

:::proof
Immediate.
:::
```

Kinds: `theorem`, `lemma`, `proposition`, `corollary`, `definition`, `remark`
(all share one counter, as in `amsthm`) and `proof` (unnumbered).

Visit `/dev/math-test` locally to check macros render as expected.

## Commands

| Command | Effect |
|---|---|
| `npm run dev` | Local server with hot reload |
| `npm run build` | Static build into `dist/` |
| `npm test` | Type check, unit tests, and build-output tests |

## Placeholders to replace

- Headshot — drop a square photo at `public/haolin.jpg` and point `photo` in
  `src/lib/site.ts` at `/haolin.jpg`
- Google Scholar and LinkedIn URLs in `src/lib/site.ts`
````

- [ ] **Step 3: Verify the workflow parses and the suite still passes**

```bash
npx --yes js-yaml .github/workflows/deploy.yml > /dev/null && echo "workflow yaml ok"
npm test
```

Expected: `workflow yaml ok`, then the full suite passes. Do not run any `gh` command.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "ci: add Pages deploy workflow and README"
```

---

## Self-Review Notes

Checked against `docs/superpowers/specs/2026-07-27-personal-website-design.md`:

- Every spec section maps to a task. Stack → 1; tokens, theme, typography → 2; math and macros → 3; theorem environments → 4; blog content model → 5; publications content model → 6; home page → 7; RSS, sitemap, Open Graph, 404 → 8; link check → 9; repository and deployment → 10.
- Spec requirement "keep the math renderer isolated to a single configuration point" is satisfied by the single `rehypeKatex` entry in `astro.config.ts` and the standalone `katex-macros.ts`.
- Spec non-goal "no tags or categories" — no task introduces them. The migrated post's original `tags` and `category` fields are dropped by the Task 5 frontmatter.
- Spec placeholders (Scholar, LinkedIn, headshot) are created in Tasks 1 and 7 and documented in the Task 10 README.
- Type consistency: `getPublishedPosts` and `formatDate` live in `src/lib/posts.ts`, defined in Task 5 Step 2 and used with those exact names in Tasks 5, 7, and 8. `Publication`, `AUTHOR`, and `publications` are defined in Task 6 Step 1 and used in Tasks 6 and 7. `remarkTheorems` is defined in Task 4 Step 3 and registered in Task 4 Step 5. `PostRow` props (`slug`, `title`, `description`, `date`) match both call sites.

---

## Post-merge deploy

Run these steps only after the final whole-branch review is clean and `build-site` has
been merged into `main`. They create a public repository and publish the site.

- [ ] **Step 1: Create the GitHub repository and push `main`**

```bash
git checkout main
git merge --no-ff build-site -m "Merge build-site: new Astro personal website"
gh repo create JamesLi128.github.io --public --source=. --remote=origin --push
```

- [ ] **Step 2: Enable Pages with the Actions source**

```bash
gh api -X POST repos/JamesLi128/JamesLi128.github.io/pages -f build_type=workflow
```

If this returns 409 because Pages is already configured, update instead:

```bash
gh api -X PUT repos/JamesLi128/JamesLi128.github.io/pages -f build_type=workflow
```

- [ ] **Step 3: Watch the deploy**

```bash
gh run watch --exit-status
```

Expected: both jobs succeed. If `npm ci` fails, `package-lock.json` was not committed — commit it and push.

- [ ] **Step 4: Verify the live site**

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://jamesli128.github.io/
curl -sS -o /dev/null -w '%{http_code}\n' https://jamesli128.github.io/publications/
curl -sS -o /dev/null -w '%{http_code}\n' https://jamesli128.github.io/blog/web-development-with-ai/
curl -sS https://jamesli128.github.io/ | grep -c 'katex\|Haolin'
```

Expected: three `200` responses and a non-zero grep count. Pages can take a minute to propagate on first publish; retry before investigating.

- [ ] **Step 5: Commit any fixes and push**

```bash
git add -A
git commit -m "ci: build, test, and deploy to GitHub Pages"
git push
```

---
