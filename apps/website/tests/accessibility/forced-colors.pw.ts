import { expect, type Locator, test } from "@playwright/test";
import sharp from "sharp";

const fill = (target: Locator) =>
	target.evaluate((element) => {
		const { color, backgroundColor } = getComputedStyle(element);
		return { color, backgroundColor };
	});

for (const colorScheme of ["light", "dark"] as const)
	test.describe(`forced colours, ${colorScheme}`, () => {
		test.use({ baseURL: "http://localhost:4322", colorScheme });
		test.beforeEach(async ({ page }) => {
			await page.emulateMedia({ forcedColors: "active" });
			await page.goto("/");
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		});

		test("a loading button keeps the idle fill and hides its label", async ({
			page,
		}) => {
			const idle = await fill(
				page.getByRole("button", { name: "Publish", exact: true }).first(),
			);
			const busy = await fill(
				page.locator("button.cv-button[aria-busy=true]").first(),
			);
			expect(busy.backgroundColor).toBe(idle.backgroundColor);
			expect(busy.color).toBe(idle.backgroundColor);
		});

		test("highlighted code lines keep readable text", async ({ page }) => {
			const marked = page.locator("mark.cv-code-line[data-gutter]").first();
			await marked.scrollIntoViewIfNeeded();
			const box = await marked.boundingBox();
			expect(box).not.toBeNull();
			if (!box) return;
			const inside = {
				x: box.x + 2,
				y: box.y + 2,
				width: 200,
				height: box.height - 4,
			};
			const { channels } = await sharp(await page.screenshot({ clip: inside }))
				.greyscale()
				.stats();
			const [grey] = channels;
			expect(grey && grey.max - grey.min).toBeGreaterThan(128);
		});
	});
