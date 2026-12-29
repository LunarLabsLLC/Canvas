import { expect, type Locator, type Page, test } from "@playwright/test";
import { openLive } from "../hydration";

const spacing =
	"*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";
const space = (page: Page) => page.addStyleTag({ content: spacing });

const cut = (text: Locator) =>
	text.evaluate((element) => {
		const range = document.createRange();
		range.selectNodeContents(element);
		const { left, right } = range.getBoundingClientRect();
		const box = element.getBoundingClientRect();
		const { paddingLeft, paddingRight } = getComputedStyle(element);
		return (
			left < box.left + Number.parseFloat(paddingLeft) - 0.5 ||
			right > box.right - Number.parseFloat(paddingRight) + 0.5
		);
	});

const showsWhenFocused = async (cell: Locator) => {
	await expect(cell).toBeVisible();
	expect(await cut(cell)).toBe(true);
	await cell.click();
	await expect(cell).toBeFocused();
	expect(await cut(cell)).toBe(false);
	await expect(cell).toBeInViewport({ ratio: 1 });
};

test.describe("text spacing", () => {
	test("a data grid cell shows its whole value while focused", async ({
		page,
	}) => {
		await page.goto("http://localhost:4322/");
		await space(page);
		await showsWhenFocused(
			page
				.getByRole("grid", { name: "Requests" })
				.getByRole("gridcell", { name: "29/12/2026" }),
		);
	});

	test("file names stay readable at 320 px", async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 844 });
		await openLive(page, "/blocks/preview/file-manager/");
		await space(page);
		await showsWhenFocused(
			page.getByRole("rowheader", { name: "Studio guide.pdf" }),
		);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBe(320);
	});

	test("a narrow trend chart keeps whole axis labels", async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 844 });
		await openLive(page, "/docs/react/trend-chart/");
		await space(page);
		const labels = page
			.locator(".cv-chart-axis")
			.first()
			.locator("span:visible");
		await expect(labels).toHaveText(["08:00", "20:00"]);
		for (const label of await labels.all())
			expect(
				await label.evaluate(
					({ scrollWidth, clientWidth }) => scrollWidth <= clientWidth,
				),
			).toBe(true);
	});

	test("adjacent page links wrap instead of widening the page", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 320, height: 844 });
		await openLive(page, "/docs/contributing/components/");
		await space(page);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBe(320);
		const next = page.getByRole("link", { name: /^Next/ });
		await next.scrollIntoViewIfNeeded();
		await expect(next).toBeInViewport({ ratio: 1 });
	});
});
