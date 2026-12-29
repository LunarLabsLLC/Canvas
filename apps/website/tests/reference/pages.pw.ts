import { expect, test } from "@playwright/test";
import reference from "../../src/generated/reference.json" with {
	type: "json",
};

const phone = { width: 390, height: 844 };

for (const { name, title, parts } of reference)
	test(`${name} page hydrates, lists its props and fits a phone`, async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(error.message));
		page.on("console", (message) => {
			if (message.type() === "error") errors.push(message.text());
		});
		await page.setViewportSize(phone);
		await page.goto(`/docs/react/${name}/`);
		await expect(
			page.getByRole("heading", { level: 1, name: title, exact: true }),
		).toBeVisible();
		await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
		for (const part of parts)
			await expect(
				page.locator("h3 code").getByText(part.name, { exact: true }),
			).toBeVisible();
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
		expect(errors).toEqual([]);
	});

test("previews are live and the theme select restyles them", async ({
	page,
}) => {
	await page.goto("/docs/react/dialog/");
	await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
	await page.getByRole("button", { name: "Rename project" }).click();
	const dialog = page.getByRole("dialog", { name: "Rename project" });
	await expect(dialog).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	await page.getByRole("combobox", { name: "Preview theme" }).selectOption({
		index: 1,
	});
	await expect(page.locator(".stage").first()).toHaveAttribute(
		"data-theme",
		/.+/,
	);
});

test("source tabs switch between React and HTML", async ({ page }) => {
	await page.goto("/docs/react/button/");
	await page.getByRole("tab", { name: "HTML and CSS" }).click();
	await expect(
		page.getByRole("tabpanel", { name: "HTML and CSS" }),
	).toContainText("canvas add css/button");
	await page.keyboard.press("ArrowLeft");
	await expect(page.getByRole("tab", { name: "React" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
});

test("copy actions carry the source and the props", async ({
	context,
	page,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.goto("/docs/react/checkbox/");
	await page.getByRole("button", { name: "Copy Markdown" }).click();
	const text = await page.evaluate(() => navigator.clipboard.readText());
	expect(text).toContain("# Checkbox for React");
	expect(text).toContain("<Checkbox defaultChecked>");
	expect(text).toContain("| `onCheckedChange` |");
	await page.getByRole("button", { name: "Copy AI prompt" }).click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
		"Do not invent props.",
	);
});

test("search finds a React component by one of its parts", async ({ page }) => {
	await page.goto("/docs/");
	await page.keyboard.press("Control+k");
	await page
		.getByRole("searchbox", { name: "Search Canvas" })
		.fill("react dialogactions");
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/\/docs\/react\/(alert-)?dialog\/$/);
});

test("CSS previews keep their demos and theme select", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Save", exact: true }).first().click();
	await expect(page.locator(".stage output").first()).toHaveText(
		"Save pressed",
	);
	await page.getByRole("combobox", { name: "Preview theme" }).selectOption({
		index: 1,
	});
	await expect(page.locator(".stage").first()).toHaveAttribute(
		"data-theme",
		/.+/,
	);
});
