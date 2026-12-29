import { readFileSync } from "node:fs";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import origins from "../../origins.json" with { type: "json" };
import { bundleLicenses } from "../../packages/cli/scripts/licenses.ts";
import manifest from "./package.json" with { type: "json" };

const licenses = {
	name: "canvas-licenses",
	applyToEnvironment: ({ name }) => name === "client",
	generateBundle(_, bundle) {
		this.emitFile({
			type: "asset",
			fileName: "third-party-licenses.txt",
			source: bundleLicenses([
				"node_modules/astro",
				...Object.keys(manifest.dependencies)
					.filter((name) => name.startsWith("@fontsource/"))
					.map((name) => `node_modules/${name}`),
				...Object.values(bundle).flatMap(({ moduleIds = [] }) => moduleIds),
				...JSON.parse(
					readFileSync("src/generated/preview-inputs.json", "utf8"),
				),
			]),
		});
	},
};

export default defineConfig({
	site: origins.site,
	output: "static",
	integrations: [react(), sitemap()],
	vite: { plugins: [licenses] },
});
