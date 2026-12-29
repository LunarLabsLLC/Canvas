import { expect, type Locator, test } from "@playwright/test";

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
	});
