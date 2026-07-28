# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal academic site for Haolin Li (PhD student, George Mason). Astro 7 static site, no client framework, built to `dist/` and published to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main` — but only if `npm test` passes.

## Commands

| Command | Effect |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Static build into `dist/` |
| `npm run check` | `astro check` — type checks `.astro` + `.ts` (strict) |
| `npm run test:unit` | Unit tests only (no build needed) |
| `npm run test:build` | `astro build`, then the build-output tests |
| `npm test` | check → unit → build → build tests. This is the CI gate. |

Single test file / single test: `npx vitest run tests/unit/posts.test.ts`, `npx vitest run -t "excludes draft posts"`. Note that anything under `tests/build/` reads files out of `dist/`, so run `npm run build` first or you are asserting against a stale build.

## Two kinds of tests

- `tests/unit/` — pure TypeScript, imports modules directly (`src/lib/posts.ts`, `src/plugins/remark-theorems.ts`). The remark plugin is tested by running it through a standalone `unified` pipeline, not through Astro.
- `tests/build/` — reads the emitted HTML from `dist/` with `readFileSync` and asserts on substrings. This is how page-level behavior (routing, drafts, KaTeX output, OG tags, theme script, sitemap/RSS) is verified. When you change a page, the test that covers it is usually a string match in one of these files and will need updating.

Logic that lives inline in an `.astro` frontmatter block can't be imported by a unit test. `tests/unit/selected-publications.test.ts` documents this tradeoff explicitly — read its header comment before adding another duplicated-expression test rather than repeating the pattern blindly.

## Content

**Blog posts** are a content collection (`src/content.config.ts`) loaded by glob from `src/content/blog/**/*.md`. The file or directory name is the URL slug; a post with assets gets its own directory with `index.md` plus colocated images referenced relatively (`![](./cost.png)`). Schema: `title`, `date`, `description` required, `draft` defaults to false.

Always read posts through `getPublishedPosts()` in `src/lib/posts.ts`, never `getCollection("blog")` directly — the helper is what filters drafts and sorts newest-first, and `src/pages/blog/[...slug].astro` generates static paths from it, so a draft has no page at all.

**Publications** are not a collection — they are a plain typed array in `src/data/publications.ts`. The homepage shows the newest three (`sort by year, slice(0, 3)` inline in `src/pages/index.astro`); `/publications` shows all.

**Site identity** (name, affiliation, email, photo, external links, canonical URL) is centralized in `src/lib/site.ts`. Change it there, not in pages. `links.scholar` and `links.linkedin` are still `PLACEHOLDER` URLs, and `public/Haolin_Li_CV.pdf` is a stub, not a real CV.

## Math and theorem environments

KaTeX renders at build time (`remark-math` + `rehype-katex`), configured once in `astro.config.ts` — pages ship static HTML, no client-side math JS.

Shared macros live in `src/lib/katex-macros.ts` and are injected globally (`\R`, `\E`, `\norm{}`, `\eps`, …). Add new macros there rather than `\newcommand` inside a post.

`src/plugins/remark-theorems.ts` is a custom remark plugin sitting on top of `remark-directive`. It rewrites `:::theorem[Optional label]{#optional-id}` container directives into `<div class="thm thm-theorem">` with a `.thm-head` div carrying `data-kind`. Numbering is CSS counters in `prose.css`, amsthm-style: `theorem`/`lemma`/`proposition`/`corollary`/`definition`/`remark` share one counter, `proof` is unnumbered. Adding a kind means touching both the `TITLES` map in the plugin and the counter/label rules in `src/styles/prose.css`.

`/dev/math-test` is a scratch page for eyeballing macros and theorem rendering. It is filtered out of the sitemap in `astro.config.ts` and linked from nowhere.

## Styling and theming

Three layers, deliberately:

- `src/styles/tokens.css` — every color, font, size, and spacing value as a CSS custom property, with `:root[data-theme="dark"]` overrides. Use tokens; don't hardcode colors. Some contrast values carry comments recording their WCAG ratio — preserve that when editing.
- `src/styles/global.css` — imports tokens and sets element defaults. Pulled in by `BaseHead.astro`, so it reaches every page.
- `src/styles/prose.css` — long-form article styles (headings, KaTeX, theorem blocks). Imported only by `Post.astro` and `Prose.astro`.

Anything narrower belongs in a scoped `<style>` block in the component itself.

Theme is an inline, render-blocking script in `Base.astro` that sets `document.documentElement.dataset.theme` from `localStorage` (falling back to `prefers-color-scheme`) before first paint, to avoid a flash. Keep it inline and keep it first in `<head>`; `tests/build/theme.test.ts` asserts on it.

## Layouts

`Base.astro` is the shell (head, nav, footer) for every page. `Post.astro` wraps it for blog posts and adds the table of contents from Astro's `headings`. `Prose.astro` is for standalone markdown pages and handles a subtlety worth knowing: when a `.md` page sets `layout:` in its frontmatter, Astro passes that frontmatter under `Astro.props.frontmatter` rather than spreading it — the layout supports both call styles and the comment there explains why.
