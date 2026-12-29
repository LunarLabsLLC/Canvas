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

for (const colorScheme of ["light", "dark"] as const)
	test.describe(`forced colours on the site, ${colorScheme}`, () => {
		test.use({ colorScheme });
		test.beforeEach(({ page }) =>
			page.emulateMedia({ forcedColors: "active" }),
		);

		const outlines = (page: Page, pressed: boolean) =>
			page
				.locator(`main button[aria-pressed="${pressed}"]:visible`)
				.evaluateAll((buttons) =>
					buttons.map((button) => getComputedStyle(button).outlineStyle),
				);
		const fills = (chips: Locator) =>
			chips.evaluateAll((spans) =>
				spans.map((span) => getComputedStyle(span).backgroundColor),
			);

		test("Studio marks its pressed toggles and shows theme colours", async ({
			page,
		}) => {
			await openLive(page, "/studio/");
			await expect
				.poll(async () => (await outlines(page, true)).length)
				.toBeGreaterThan(3);
			expect(new Set(await outlines(page, true))).toEqual(new Set(["solid"]));
			expect(new Set(await outlines(page, false))).toEqual(new Set(["none"]));
			const chips = page.locator(".swatches span");
			expect(new Set(await fills(chips)).size).toBe(await chips.count());
			await expect(chips.first()).toHaveCSS("border-top-style", "solid");
			const device = page.locator('.devices [aria-pressed="true"]').first();
			await device.focus();
			await expect(device).toHaveCSS("outline-offset", "2px");
		});

		test("the theme editor marks the chosen preset and edges its colours", async ({
			page,
		}) => {
			await openLive(page, "/themes/");
			const presets = page.locator(".theme-actions fieldset button");
			await expect(presets.first()).toHaveCSS("outline-style", "solid");
			await expect(presets.nth(1)).toHaveCSS("outline-style", "none");
			await presets.first().focus();
			await expect(presets.first()).toHaveCSS("outline-offset", "2px");
			await expect(page.locator(".theme-dot").first()).toHaveCSS(
				"border-top-style",
				"solid",
			);
		});

		test("the site nav underlines only the current page", async ({ page }) => {
			await page.goto("/themes/");
			expect(
				await page
					.locator("#primary a")
					.evaluateAll((links) =>
						links
							.filter(
								(link) =>
									getComputedStyle(link).textDecorationLine === "underline",
							)
							.map((link) => link.textContent),
					),
			).toEqual(["Themes"]);
		});

		for (const block of [
			"package-registry",
			"pipeline",
			"operations-dashboard",
			"file-manager",
		])
			test(`${block} marks its pressed button`, async ({ page }) => {
				await openLive(page, `/blocks/preview/${block}/`);
				expect(new Set(await outlines(page, false))).toEqual(new Set(["none"]));
				await page
					.locator('main button[aria-pressed="false"]:visible')
					.first()
					.press("Enter");
				const focused = page.locator("main button:focus");
				await expect(focused).toHaveAttribute("aria-pressed", "true");
				await expect(focused).toHaveCSS("outline-offset", "2px");
				await focused.blur();
				const pressed = await outlines(page, true);
				expect(pressed.length).toBeGreaterThan(0);
				expect(new Set(pressed)).toEqual(new Set(["solid"]));
			});

		test("the palette showcase keeps its colours", async ({ page }) => {
			await openLive(page, "/blocks/preview/showcase-signal/");
			const steps = page.locator(".cb-showcase-signal dl > div");
			expect(new Set(await fills(steps)).size).toBe(await steps.count());
		});
	});
