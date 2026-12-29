import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("install commands use the source checkout and local CLI", async ({
	page,
}) => {
	await page.getByText("Install from source").click();
	const setup = page.getByRole("button", { name: "Copy install command" });
	await expect(setup).toHaveAttribute(
		"data-copy",
		/bun install .*\n.*build\n.*packages\/cli && bun link/,
	);
	await expect(
		page.getByRole("button", { name: "Copy canvas add command" }),
	).toHaveAttribute("data-copy", "canvas init && canvas add button");
});

test("icon search copies the selected style and continues in the library", async ({
	page,
}) => {
	const input = page.getByRole("searchbox", { name: "Search icons" });
	await input.fill("magniferrr");
	await expect(page.locator("#icons output")).toContainText("No matches");
	await input.fill("pulse");
	await page.getByLabel("Icon style").selectOption("sharp");
	const result = page.getByRole("button", { name: "Copy activity SVG" });
	await expect(result).toHaveAttribute("data-copy", /stroke-linecap="square"/);
	await input.press("Enter");
	await expect(page.getByRole("radio", { name: "sharp" })).toBeChecked();
	await expect(input).toHaveValue("pulse");
});

test("the chosen preset opens in the theme editor", async ({ page }) => {
	await page.getByText("Cobalt", { exact: true }).click();
	const editor = page.getByRole("link", { name: "Edit in theme editor" });
	await expect(page.getByLabel("Accent", { exact: true })).toHaveValue(
		"#1f4fd8",
	);
	await editor.click();
	await expect(page.getByRole("textbox", { name: "Theme name" })).toHaveValue(
		"cobalt",
	);
});

test("a custom accent regenerates the palette and transfers to the editor", async ({
	page,
}) => {
	await page.getByLabel("Accent", { exact: true }).fill("#ba4b33");
	await expect(
		page.getByRole("button", { name: /Copy #ba4b33/i }),
	).toBeVisible();
	await page.getByRole("link", { name: "Edit in theme editor" }).click();
	await expect(
		page.getByRole("button", { name: /Accent #ba4b33/i }),
	).toBeVisible();
});

test("Studio receives the live progress value and variant", async ({
	page,
}) => {
	const progress = page.getByRole("slider", { name: "Progress" });
	await page.emulateMedia({ reducedMotion: "reduce" });
	await progress.press("ArrowRight");
	await expect(page.locator(".ring circle:last-child")).toHaveCSS(
		"stroke-dashoffset",
		/35px/,
	);
	await expect(page.getByRole("progressbar")).toHaveAttribute(
		"aria-valuenow",
		"65",
	);
	await page.getByRole("link", { name: "Open in Studio" }).click();
	const live = page
		.frameLocator('iframe[title="Live preview"]')
		.getByRole("progressbar");
	await expect(live).toHaveAttribute("aria-valuenow", "65");
	await expect(live).toHaveClass(/cv-progress--circular/);
});

test("motion controls respect reduced motion and the FAQ works with the keyboard", async ({
	page,
}) => {
	await page.getByRole("button", { name: "Pause", exact: true }).click();
	await page.getByLabel("Motion background").selectOption("particles");
	await expect(page.locator("#motion canvas")).toHaveCount(1);
	await page.getByRole("button", { name: "Play", exact: true }).click();
	await page.emulateMedia({ reducedMotion: "reduce" });
	await expect(
		page.getByRole("button", { name: "Replay spring" }),
	).toBeHidden();
	await page.getByText("Do I need React?").press("Enter");
	await expect(page.getByText(/Use Canvas CSS on its own/)).toBeVisible();
});
