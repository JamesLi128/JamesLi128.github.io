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
