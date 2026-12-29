import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4321";

export default defineConfig({
	testDir: "./tests",
	projects: [
		{ name: "icons", testMatch: "icons/*.pw.ts" },
		{
			name: "reference",
			testMatch: "reference/*.pw.ts",
			dependencies: ["icons"],
		},
	],
	outputDir: "./.astro/test-results",
	use: {
		baseURL,
		viewport: { width: 1440, height: 900 },
		launchOptions: {
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
		},
	},
	webServer: {
		reuseExistingServer: true,
		command: "bun run preview --port 4321",
		url: `${baseURL}/icons/`,
	},
});
