import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4321";

export default defineConfig({
	testDir: "./tests",
	projects: [
		{ name: "icons", testMatch: "icons/*.pw.ts" },
		{ name: "budget", testMatch: "budget/*.pw.ts", dependencies: ["icons"] },
		{
			name: "reference",
			testMatch: "reference/**/*.pw.ts",
			fullyParallel: true,
			dependencies: ["icons"],
		},
		{
			name: "gallery",
			testMatch: "accessibility/gallery.pw.ts",
			fullyParallel: true,
			use: { trace: "off" },
			dependencies: ["icons"],
		},
		{
			name: "accessibility",
			testMatch: "accessibility/*.pw.ts",
			testIgnore: "accessibility/gallery.pw.ts",
			fullyParallel: true,
			use: { trace: "off" },
			dependencies: ["icons"],
		},
		...(["chromium", "firefox"] as const).map((browserName) => ({
			name: `studio-${browserName}`,
			testMatch: "studio/*.pw.ts",
			fullyParallel: true,
			use: { browserName, launchOptions: {} },
			dependencies: ["icons"],
		})),
		{
			name: "themes",
			testMatch: "themes/*.pw.ts",
			fullyParallel: true,
			dependencies: ["icons"],
		},
		{
			name: "themes-firefox",
			testMatch: "themes/*.pw.ts",
			fullyParallel: true,
			use: { browserName: "firefox", launchOptions: {} },
			dependencies: ["icons"],
		},
		{
			name: "reference-firefox",
			testMatch: ["reference/overlays.pw.ts", "reference/forms/*.pw.ts"],
			fullyParallel: true,
			use: { browserName: "firefox", launchOptions: {} },
			dependencies: ["icons"],
		},
		{
			name: "webkit",
			testMatch: [
				"accessibility/gallery.pw.ts",
				"reference/**/*.pw.ts",
				"studio/*.pw.ts",
				"themes/*.pw.ts",
			],
			fullyParallel: true,
			use: { browserName: "webkit", launchOptions: {} },
			dependencies: ["icons"],
		},
	],
	forbidOnly: Boolean(process.env.CI),
	workers: process.env.CI ? "100%" : undefined,
	outputDir: "./.astro/test-results",
	use: {
		baseURL,
		viewport: { width: 1440, height: 900 },
		trace: { mode: "retain-on-failure", screenshots: false },
		screenshot: "only-on-failure",
		launchOptions: {
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
		},
	},
	webServer: [
		{
			reuseExistingServer: true,
			command: "bun run preview --port 4321",
			url: `${baseURL}/icons/`,
		},
		{
			reuseExistingServer: true,
			command: "bun run gallery",
			cwd: "../../packages/ui",
			env: { NODE_ENV: "production", PORT: "4322" },
			url: "http://localhost:4322",
		},
	],
});
