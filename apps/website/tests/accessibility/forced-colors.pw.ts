import { expect, type Locator, type Page, test } from "@playwright/test";
import sharp from "sharp";
import { openLive } from "../hydration";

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

test.describe("forced colours on the site", () => {
	test.use({ colorScheme: "dark" });
	test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: "active" }));

	const outlines = (page: Page, pressed: boolean) =>
		page
			.locator(`main button[aria-pressed="${pressed}"]:visible`)
			.evaluateAll((buttons) =>
				buttons.map((button) => getComputedStyle(button).outlineStyle),
			);

	test("Studio marks its pressed toggles and shows theme colours", async ({
		page,
	}) => {
		await openLive(page, "/studio/");
		const pressed = await outlines(page, true);
		expect(pressed.length).toBeGreaterThan(3);
		expect(new Set(pressed)).toEqual(new Set(["solid"]));
		expect(new Set(await outlines(page, false))).toEqual(new Set(["none"]));
		const chips = page.locator(".swatches span");
		expect(
			new Set(
				await chips.evaluateAll((spans) =>
					spans.map((span) => getComputedStyle(span).backgroundColor),
				),
			).size,
		).toBe(await chips.count());
	});

	test("the theme editor marks the chosen preset", async ({ page }) => {
		await openLive(page, "/themes/");
		const presets = page.locator(".theme-actions fieldset button");
		await expect(presets.first()).toHaveCSS("outline-style", "solid");
		await expect(presets.nth(1)).toHaveCSS("outline-style", "none");
	});
});
