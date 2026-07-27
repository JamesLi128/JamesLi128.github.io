import { defineConfig } from "astro/config";
import { site } from "./src/lib/site";

export default defineConfig({
  site: site.url,
});
