# Personal academic website — design

**Date:** 2026-07-27
**Owner:** Haolin Li (github: JamesLi128)
**Status:** Approved

## Goal

A personal academic site with three surfaces: an intro page, a publication list, and a
math-heavy blog. Clean and typographically considered, not a template. Light and dark
themes. Blog posts are authored as single local markdown files and appear on the site
with no registration step.

This replaces the existing `JamesLi128/Haolin-Li` React SPA, whose layout is unsatisfactory
and whose blog posts are stored as JavaScript objects rather than markdown. The old repo is
left untouched as a fallback.

## Non-goals

- Tags, categories, or search on the blog. Rejected as redundant at this volume.
- Dedicated Experience, Education, Projects, or Teaching pages. That material belongs on
  LinkedIn; the intro prose covers it narratively.
- Comments, analytics, newsletter signup.
- Automatic `\ref`-style cross-references between theorems. Manual anchor links suffice.

## Decisions

### Stack

Astro 5 with TypeScript. No UI framework. The only JavaScript shipped to the browser is the
theme toggle; everything else is static HTML generated at build time.

Styling is hand-written CSS using custom properties as design tokens: one global stylesheet
for tokens, resets, and prose styles, plus scoped `<style>` blocks per component. Tailwind
is deliberately not used — at this size, tokens produce cleaner light/dark theming and less
markup noise.

### Repository and deployment

New repository `JamesLi128/JamesLi128.github.io`, local checkout at
`~/Documents/JamesLi128.github.io`, default branch `main`. The site serves from
`https://jamesli128.github.io` with no base path, which removes the asset-path problems the
old project-repo setup had.

GitHub Actions builds on every push to `main` and deploys via `actions/deploy-pages`. Pages
source must be set to "GitHub Actions" in repository settings, not a `gh-pages` branch.

The `gh` CLI is not installed on this machine, so the GitHub repository is created manually
through the web UI before the first push.

### Authoring format

Markdown, with math rendered by KaTeX at build time.

This was evaluated against Typst, raw LaTeX, and Quarto. The deciding factor was
reversibility rather than feature count: markdown converts cleanly out to LaTeX, Typst, or
PDF via pandoc, so no post is trapped, and the math renderer can be swapped with a config
change. The alternatives each require accepting a heavier or more fragile pipeline now to
buy features that may not be needed.

Rejected alternatives, with reasons:

- **Typst.** HTML export remains experimental as of 0.15 (June 2026). MathML equation export
  is a genuine improvement, but multi-page output is behind a feature flag, MathML rendering
  quality varies across browsers by Typst's own documentation, and CeTZ/Fletcher diagrams
  need manual `html.frame` SVG wrapping that breaks inline flow. Decisively, pandoc cannot
  convert `.typ` out to any other format.
- **Raw LaTeX.** Pandoc handles only a restricted subset and breaks on custom macros.
  LaTeXML is high fidelity — arXiv uses it — but requires a Perl toolchain, builds slowly,
  and emits verbose markup with its own class system that resists restyling. It renders
  papers faithfully; it is not a design system.
- **Quarto.** The strongest alternative. Offers numbered theorem environments with real
  cross-references, `.bib` citations, and executable code cells. Ruled out because its own
  maintainers' "State of Quarto for Mathematics" discussion documents no support for theorem
  groups with shared counters, no ability to reference individual lines within `align`
  (open since 2022), and inconsistent `\newcommand` handling across HTML and PDF. Adopting
  it also means either losing Astro-level design control or adding a preprocessor that
  discards the cross-referencing that motivated the choice.

The build must keep the math renderer isolated to a single configuration point, so
substituting MathJax later — which would add in-document `\newcommand`, automatic equation
numbering, and `\eqref` — is a config change rather than a migration.

## Content model

### Blog

One markdown file per post at `src/content/blog/<slug>.md`. The filename is the URL slug.

```yaml
---
title: Sharpness and the implicit bias of SGD
date: 2026-07-20
description: One line, shown on the blog index.
draft: false        # optional, defaults false; excluded from build when true
---
```

An Astro content-collection Zod schema validates this. A malformed or missing field fails
the build with a located error rather than shipping a broken page.

### Publications

`src/data/publications.ts`, a typed array. This is structured data, not prose, so a data
file is a better fit than markdown.

Fields: `title`, `authors` (string array), `venue`, `year`, `status` (optional, e.g.
"Under review"), and `links` (optional: `arxiv`, `pdf`, `doi`, `code`).

The author whose name matches "Haolin Li" is emphasised automatically when rendering, so the
list needs no manual markup.

Migrated from the old repo's `src/assets/publications.js`:

1. FedGTEA: Federated Class-Incremental Learning with Gaussian Task Embedding and
   Alignment — Li, Bidkhori — under review, AISTATS 2026 — arXiv:2510.12927
2. Graph Sampling for Scalable and Expressive Graph Neural Networks on Homophilic Graphs —
   Li, Wang, Ruiz — EUSIPCO 2025 — arXiv:2410.16593
3. Implementation of pretrained CNNs on cancer detection — Li — ICISCAE 2022 — IEEE

## Math

`remark-math` and `rehype-katex`, rendering to HTML at build time. Output ships already
typeset: no client-side rendering, no flash of raw `$x^2$` before hydration, no cost on the
reader's machine, and it works with JavaScript disabled. KaTeX CSS and fonts are
self-hosted, not loaded from a CDN.

Supported: inline `$...$`, display `$$...$$`, and all KaTeX environments (`align`,
`aligned`, `cases`, `pmatrix`, and so on).

### Macros

`src/lib/katex-macros.ts` exports a macro object passed to `rehype-katex`, applied to every
post. Defining `\R`, `\E`, `\argmin`, `\norm` once makes them available everywhere without
per-post redefinition.

### Theorem environments

Authored with `remark-directive` syntax:

```markdown
:::theorem[Convergence of SGD]
Under assumptions A1–A3, $\E[\|\nabla f(x_T)\|^2] \le \epsilon$.
:::

:::proof
Immediate from the descent lemma.
:::
```

A local remark plugin maps these to semantic HTML with class names. Numbering uses a CSS
counter scoped to the article, shared across all numbered kinds — matching `amsthm`'s
default behaviour, so a theorem followed by a lemma yields "Theorem 1" then "Lemma 2".

Kinds: `theorem`, `lemma`, `proposition`, `corollary`, `definition`, `remark` (all numbered,
sharing one counter) and `proof` (unnumbered, terminated with ∎).

An optional id — `:::theorem{#thm-main}` — emits an anchor so posts can link to a result
manually.

### Diagrams

Out of scope for the plugin layer. TikZ-style diagrams are included as pre-compiled SVG
assets, which is the practical answer under every authoring format considered.

## Design system

### Typography

Self-hosted variable fonts, subset to latin, avoiding both a third-party request and layout
shift on load.

- **Source Serif 4** — headings and blog prose. Chosen to sit naturally alongside KaTeX's
  serif math.
- **Inter** — navigation and interface chrome.
- **JetBrains Mono** — dates, arXiv identifiers, and code.

Prose measure is approximately 68 characters; the content column is approximately 720px.

### Colour and theme

Every colour is a token declared once on `:root` and overridden under `[data-theme="dark"]`.
Light mode is a warm off-white ground with near-black ink; dark mode uses a soft near-black
rather than pure `#000`. A single ink-blue accent carries links.

Theme follows the operating system preference by default. A toggle in the navigation
overrides it and persists the choice in `localStorage`. A small inline script in `<head>`
applies the stored theme before first paint, so a dark-mode visitor never sees a white flash.

### Structure

Hairline rules and whitespace carry the layout. No cards, no shadows, no gradients.

Code blocks use Astro's built-in Shiki with paired light and dark themes swapped by CSS —
no syntax-highlighting JavaScript.

## Pages

| Route | Contents |
|---|---|
| `/` | Photo, name, role line, two to three paragraphs of bio with GMU/JHU/RUC woven in, link row (email · Google Scholar · GitHub · LinkedIn · CV), then Selected publications (3) and Recent writing (3) |
| `/publications` | Full list, grouped by year, newest first |
| `/blog` | Rows of date · title · description, grouped by year, newest first |
| `/blog/<slug>` | The post. Above ~1100px viewport width, an auto-generated table of contents from `h2`/`h3` sits in the left margin; hidden below that |
| `/404` | Not found |

Also generated: `/rss.xml`, a sitemap, and Open Graph meta tags.

### Placeholders

The following are placeholders in the initial build, to be replaced by the owner:

- Google Scholar profile URL
- LinkedIn profile URL
- Headshot image at `public/haolin.jpg`

The CV PDF is carried over from the old repository as `public/Haolin_Li_CV.pdf`.

## Content migration

From the old repository, only `src/assets/blogs/blog1.js` ("Web Development with AI") is
migrated, converted to `src/content/blog/web-development-with-ai.md`. The remaining two
posts are scaffold filler and are dropped.

## Verification

- `astro check` — types and content-collection frontmatter schema.
- **Build-output test.** A fixture post exercising inline math, display math, nested
  `align`, custom macros, every theorem kind, and a code block is built, then asserted
  against the real HTML in `dist/`: KaTeX output present, theorem numbering correct and
  shared across kinds, proof unnumbered. This makes a renderer swap a test run rather than a
  manual audit of every post, and catches KaTeX or numbering regressions in CI.
- **Internal link check** over built output, so a renamed post slug fails the build rather
  than producing a dead link.
- The GitHub Actions workflow runs all of the above before deploying.

## Module boundaries

- `src/lib/katex-macros.ts` — macro definitions. Sole input to the math renderer's macro
  configuration.
- `src/plugins/remark-theorems.ts` — directive-to-HTML transform. Depends only on the mdast
  types; no knowledge of site styling.
- `src/data/publications.ts` — data only, no rendering.
- `src/components/` — presentational, each taking typed props. No data fetching.
- `src/styles/tokens.css` — the only file defining colour, spacing, and type-scale values.
  Components reference tokens and never literal colours, so the theme is changeable in one
  place.
