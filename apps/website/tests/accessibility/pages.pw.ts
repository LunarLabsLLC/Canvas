import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLive } from "../hydration";
import { violations } from "./axe";

const dist = new URL("../../dist/", import.meta.url);
const pages = readdirSync(dist, { encoding: "utf8", recursive: true })
	.filter((file) => file.endsWith(".html"))
	.map((file) => `/${file.replace(/index\.html$/, "")}`)
	.sort();

for (const path of pages)
	test(`${path} has no axe violations`, async ({ page }) => {
		await openLive(page, path);
		expect.soft(await violations(page), "light desktop").toEqual([]);
		await page.emulateMedia({ colorScheme: "dark" });
		await page.setViewportSize({ width: 390, height: 844 });
		expect.soft(await violations(page), "dark phone").toEqual([]);
	});
