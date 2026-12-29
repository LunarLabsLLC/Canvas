import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openLive } from "../hydration";

for (const [path, ready] of [
	["/", "#find-icon"],
	["/studio/", "pre"],
	["/icons/", "#icon-grid"],
] as const)
	test(`${path} loads only the JavaScript its budget counts`, async ({
		page,
	}) => {
		const loaded = new Set<string>();
		page.on("response", (response) => {
			const { pathname } = new URL(response.url());
			if (pathname.endsWith(".js")) loaded.add(pathname);
		});
		await openLive(page, path);
		await expect(page.locator(ready)).toBeVisible();
		await page.waitForLoadState("networkidle");
		const counted = JSON.parse(
			await readFile(".astro/first-load.json", "utf8"),
		);
		expect([...loaded].sort()).toEqual(counted[path]);
	});
