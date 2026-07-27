import { defineConfig } from "astro/config";
import remarkMath from "remark-math";
import remarkDirective from "remark-directive";
import rehypeKatex from "rehype-katex";
import sitemap from "@astrojs/sitemap";
import { site } from "./src/lib/site";
import { katexMacros } from "./src/lib/katex-macros";
import { remarkTheorems } from "./src/plugins/remark-theorems";

export default defineConfig({
  site: site.url,
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/dev/"),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMath, remarkDirective, remarkTheorems],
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
