import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import blocks from "../../src/generated/blocks.json" with { type: "json" };

for (const { slug, title, category, href, html } of blocks) {
	test(`${title} source and responsive preview`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.goto(href);
		const frame = page.frameLocator("iframe");
		await expect(frame.locator(".cb-section")).toBeVisible();
		for (const width of [1440, 768, 390]) {
			await page.getByLabel("Width").selectOption(String(width));
			await expect
				.poll(() => frame.locator("html").evaluate((node) => node.clientWidth))
				.toBe(width);
		}
		if (html) {
			await page.getByRole("tab", { name: "HTML and CSS" }).click();
			await expect(page.getByRole("tabpanel")).toContainText(
				`canvas add html/${slug}`,
			);
		}
		await page.setViewportSize({ width: 390, height: 844 });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(390);
		await page.getByLabel("Site theme").selectOption("dark");
		await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
		expect(errors).toEqual([]);
	});
	test(`${title} fits both themes`, async ({ page }) => {
		await page.goto(`/blocks/preview/${slug}/`);
		const block = page.locator(".cb-section");
		await expect(block).toBeVisible();
		const folder = `../../packages/blocks/src/${category}/${slug}/screenshots`;
		if (process.env.BLOCK_SCREENSHOTS) await mkdir(folder, { recursive: true });
		for (const width of [1440, 390]) {
			await page.setViewportSize({ width, height: 900 });
			for (const colorScheme of ["light", "dark"] as const) {
				await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
				await page.evaluate(() => document.fonts.ready);
				expect(
					await page.evaluate(() => document.documentElement.scrollWidth),
				).toBeLessThanOrEqual(width);
				if (process.env.BLOCK_SCREENSHOTS)
					await sharp(await block.screenshot())
						.webp({ quality: 90 })
						.toFile(`${folder}/${colorScheme}-${width}.webp`);
			}
		}
	});
}
