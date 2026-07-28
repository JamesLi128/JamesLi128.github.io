# jamesli128.github.io

Personal academic site — built with Astro, deployed to GitHub Pages on every push to `main`.

## Writing a post

Create one markdown file in `src/content/blog/`. The filename becomes the URL slug.

```markdown
---
title: Sharpness and the implicit bias of SGD
date: 2026-07-20
description: One line, shown on the blog index.
draft: false
---

Post body in Markdown, starting here.
```

Frontmatter fields:

| Field | Type | Notes |
|---|---|---|
| `title` | string | Required. |
| `date` | date | Required. `YYYY-MM-DD` (coerced to a `Date`). |
| `description` | string | Required. Shown on the blog index. |
| `draft` | boolean | Optional, defaults to `false`. Set `true` to keep a post out of the published listing. |

Commit the file and `git push` to `main` — the deploy workflow builds and publishes it. Nothing else to register.

## Math

Inline math with `$x^2$`, display math with `$$...$$`, rendered to static HTML by KaTeX at build time (via `remark-math` and `rehype-katex`, configured once in `astro.config.ts`).

Shared macros live in `src/lib/katex-macros.ts` and are available in every post automatically — for example `\R`, `\E`, `\P`, `\norm{}`, `\abs{}`, `\inner{}{}`, `\argmin`, `\argmax`, `\Tr`, `\Var`, `\Cov`, `\eps`. Add new macros there rather than redefining them per post.

Visit `/dev/math-test` on the local dev server (`npm run dev`) to eyeball how the macros and theorem environments render before publishing. That route is excluded from the sitemap and isn't linked from the site.

### Theorem environments

Use directive syntax:

```markdown
:::theorem[Convergence of SGD]{#thm-sgd}
Statement, with math: $\E[\norm{\nabla f(x_T)}^2] \le \eps$.
:::

:::proof
Immediate.
:::
```

The bracketed text is an optional label (e.g. a name); the `{#id}` is an optional anchor id.

Kinds: `theorem`, `lemma`, `proposition`, `corollary`, `definition`, `remark` (all share one numbering counter, as in `amsthm`), and `proof` (unnumbered).

## Commands

| Command | Effect |
|---|---|
| `npm run dev` | Local server with hot reload |
| `npm run build` | Static build into `dist/` |
| `npm run check` | Astro/TypeScript type check |
| `npm run test:unit` | Unit tests |
| `npm run test:build` | Production build, then tests against the built output |
| `npm test` | Full chain: check, unit tests, build + build-output tests — this is what CI runs |

## Deployment

`.github/workflows/deploy.yml` runs `npm test` (type check, unit tests, build, build-output tests) on every push to `main`, then publishes `dist/` to GitHub Pages via `actions/deploy-pages` only if the tests pass.

## Placeholders to replace

- **Headshot** — currently `public/haolin.svg`. Drop a new image into `public/` and point `photo` in `src/lib/site.ts` at it.
- **Google Scholar and LinkedIn URLs** — `links.scholar` and `links.linkedin` in `src/lib/site.ts` are placeholder URLs and need to be replaced with the real profiles.
- **CV** — `public/Haolin_Li_CV.pdf` is currently a 591-byte placeholder stub, not a real CV. Replace it with the actual PDF before publishing (the filename can stay the same, since `links.cv` in `src/lib/site.ts` points at `/Haolin_Li_CV.pdf`).
