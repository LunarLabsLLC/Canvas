import { expect, type Page } from "@playwright/test";

export async function openLive(page: Page, path: string) {
	await page.goto(path);
	await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}
