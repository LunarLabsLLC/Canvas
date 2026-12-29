import { expect, test } from "@playwright/test";
import { openLive } from "../hydration";

declare global {
	var shift: number;
}

for (const path of ["/", "/docs/react/button/", "/blocks/", "/studio/"])
	for (const width of [390, 1350])
		test(`${path} stays in place while it loads at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await page.addInitScript(() => {
				globalThis.shift = 0;
				new PerformanceObserver((list) => {
					for (const entry of list.getEntries())
						globalThis.shift += (
							entry as PerformanceEntry & { value: number }
						).value;
				}).observe({ type: "layout-shift", buffered: true });
			});
			await page.route("**/*.woff2", async (route) => {
				await new Promise((resolve) => setTimeout(resolve, 300));
				await route.continue();
			});
			await openLive(page, path);
			await page.waitForLoadState("networkidle");
			await page.evaluate(() => document.fonts.ready);
			expect(await page.evaluate(() => globalThis.shift)).toBeLessThan(0.05);
		});
