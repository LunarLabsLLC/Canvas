import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import origins from "../../origins.json" with { type: "json" };

export default defineConfig({
	site: origins.site,
	output: "static",
	integrations: [react(), sitemap()],
});
