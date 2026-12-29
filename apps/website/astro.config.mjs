import { readFileSync, writeFileSync } from "node:fs";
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

const headers = {
	name: "canvas-headers",
	hooks: {
		"astro:build:done": ({ dir }) =>
			writeFileSync(
				new URL("_headers", dir),
				[
					"/*",
					"  Content-Security-Policy: frame-ancestors 'self'",
					"  X-Content-Type-Options: nosniff",
					"  Strict-Transport-Security: max-age=31536000; includeSubDomains",
					"  Referrer-Policy: strict-origin-when-cross-origin",
					"/_astro/*",
					"  Cache-Control: public, max-age=31536000, immutable",
					"/studio/preview/*",
					"  Cache-Control: no-cache",
					"",
				].join("\n"),
			),
	},
};

export default defineConfig({
	site: origins.site,
	output: "static",
	integrations: [react(), sitemap(), headers],
	vite: { plugins: [licenses] },
});
