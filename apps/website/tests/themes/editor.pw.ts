import { readFile } from "node:fs/promises";
import { exportFormats, exportTheme } from "@lunarlabs/canvas-themes";
import { expect, type Page, test } from "@playwright/test";
import {
	decodeTheme,
	encodeTheme,
	MAX_SHARED_LENGTH,
} from "../../src/lib/themes/share";
import { violations } from "../accessibility/axe";
import { allowClipboard } from "../clipboard";
import { hydrated } from "../hydration";

const faint = {
	name: "faint",
	colors: { light: { "text-secondary": "#c8c8c8" } },
};

const open = async (page: Page, shared?: string) => {
	await page.goto(
		shared === undefined ? "/themes/" : `/themes/?theme=${shared}`,
	);
	await hydrated(page);
	for (const title of ["Light", "Dark"])
		await expect(
			page.frameLocator(`iframe[title="${title} preview"]`).locator("html"),
		).toHaveAttribute("data-theme", title.toLowerCase());
};

const preview = async (page: Page, title: string) => {
	const element = await page
		.locator(`iframe[title="${title} preview"]`)
		.elementHandle();
	const frame = await element?.contentFrame();
	if (!frame) throw new Error(`${title} preview has no frame`);
	return frame;
};

const variable = (page: Page, title: string, name: string) =>
	page
		.frameLocator(`iframe[title="${title} preview"]`)
		.locator("html")
		.evaluate(
			(root, property) => getComputedStyle(root).getPropertyValue(property),
			name,
		);

const button = (page: Page, title: string) =>
	page
		.frameLocator(`iframe[title="${title} preview"]`)
		.getByRole("button", { name: "Save changes" });

const pickColour = async (page: Page, label: RegExp, value: string) => {
	await page.getByRole("button", { name: label }).click();
	const code = page.getByRole("textbox", { name: "Colour code" });
	await code.fill(value);
	await code.press("Enter");
	await page.keyboard.press("Escape");
	await expect(code).toBeHidden();
};

const pickOption = async (page: Page, select: string, option: string) => {
	await page.getByRole("combobox", { name: select, exact: true }).click();
	await page.getByRole("option", { name: option, exact: true }).click();
};

const sharedTheme = (page: Page) =>
	decodeTheme(new URL(page.url()).searchParams.get("theme") ?? "");

const status = (page: Page) => page.locator("#contrast").getByRole("status");

test("controls restyle the light and dark previews together", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error") errors.push(message.text());
	});
	await open(page);
	const before = await Promise.all(
		["Light", "Dark"].map((title) =>
			variable(page, title, "--cv-color-action-primary"),
		),
	);
	await pickColour(page, /^Accent/, "#1f4fd8");
	for (const [index, title] of ["Light", "Dark"].entries())
		await expect
			.poll(() => variable(page, title, "--cv-color-action-primary"))
			.not.toBe(before[index]);

	const radius = page.getByRole("slider", { name: "Corner radius" });
	await radius.focus();
	await radius.press("Home");
	const height = (await button(page, "Dark").boundingBox())?.height ?? 0;
	await pickOption(page, "Density", "Spacious");
	await pickOption(page, "Body", "Source Serif 4");
	for (const title of ["Light", "Dark"]) {
		await expect(button(page, title)).toHaveCSS("border-radius", "0px");
		await expect(button(page, title)).toHaveCSS(
			"font-family",
			/Source Serif 4/,
		);
		await expect
			.poll(async () => (await button(page, title).boundingBox())?.height)
			.toBeGreaterThan(height);
	}
	await expect
		.poll(() => page.url().includes("theme=") && sharedTheme(page))
		.toEqual({
			name: "canvas",
			accent: "#1f4fd8",
			radiusScale: 0,
			density: "spacious",
			fonts: { body: ["Source Serif 4", "ui-serif", "serif"] },
		});
	expect(errors).toEqual([]);
});

test("undo, redo and presets work from the keyboard", async ({ page }) => {
	await open(page);
	const undo = page.getByRole("button", { name: "Undo" });
	const redo = page.getByRole("button", { name: "Redo" });
	await expect(undo).toBeDisabled();
	const radius = page.getByRole("slider", { name: "Corner radius" });
	await radius.focus();
	await radius.press("End");
	await expect(radius).toHaveValue("4");
	await page.keyboard.press("Control+z");
	await expect(radius).toHaveValue("1");
	await expect(redo).toBeEnabled();
	await page.keyboard.press("Control+Shift+z");
	await expect(radius).toHaveValue("4");

	const cobalt = page.getByRole("button", { name: "Cobalt", exact: true });
	await cobalt.focus();
	await cobalt.press("Enter");
	await expect(cobalt).toHaveAttribute("aria-pressed", "true");
	await expect(radius).toHaveValue("0.5");
	const canvas = page.getByRole("button", { name: "Canvas", exact: true });
	await canvas.focus();
	await canvas.press("Space");
	await expect(radius).toHaveValue("1");
	await expect(page).toHaveURL(/\/themes\/$/);
});

test("failing pairs name their ratio and one click fixes them", async ({
	page,
}) => {
	await open(page);
	await expect(status(page)).toHaveText(/^All \d+ pairs pass WCAG 2\.2/);
	await pickColour(page, /^Light text-secondary/, "#c8c8c8");
	await expect(status(page)).toHaveText(/^\d+ of \d+ pairs are below/);
	await expect(
		page.locator(".theme-pairs li").filter({
			hasText: "text-secondary on background",
		}),
	).toContainText(/1\.\d\d:1.*needs 4\.5:1/);
	const badge = page.getByRole("link", { name: /below contrast/ });
	await expect(badge).toHaveCount(1);
	await expect(badge).toHaveAttribute("href", "#contrast");

	await page.getByRole("button", { name: /^Fix \d+ pairs?$/ }).click();
	await expect(status(page)).toHaveText(/^All \d+ pairs pass WCAG 2\.2/);
	await expect(badge).toHaveCount(0);
	await expect(
		page.getByRole("button", { name: "Reset text-secondary in Light" }),
	).toBeVisible();
	await page.getByRole("button", { name: "Undo" }).click();
	await expect(badge).toHaveCount(1);
	await page
		.getByRole("button", { name: "Reset text-secondary in Light" })
		.click();
	await expect(status(page)).toHaveText(/^All \d+ pairs pass WCAG 2\.2/);
});

test("every format downloads the generated file and copies its text", async ({
	page,
	context,
}) => {
	await allowClipboard(context);
	await open(page, encodeTheme(faint));
	const tabs = page.getByRole("tablist", { name: "Format" }).getByRole("tab");
	await expect(tabs).toHaveCount(exportFormats.length);
	for (const [index, format] of exportFormats.entries()) {
		await tabs.nth(index).click();
		const { filename, content } = exportTheme(faint, format);
		const downloading = page.waitForEvent("download");
		await page.getByRole("button", { name: `Download ${filename}` }).click();
		const download = await downloading;
		expect(download.suggestedFilename()).toBe(filename);
		expect(await readFile(await download.path(), "utf8")).toBe(content);
		await page.getByRole("button", { name: "Copy code" }).click();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toBe(content);
	}
});

test("a design tokens file restores its theme and a bad file says why", async ({
	page,
}) => {
	await open(page);
	const upload = (name: string, content: string) =>
		page.locator("input[type=file]").setInputFiles({
			name,
			mimeType: "application/json",
			buffer: Buffer.from(content),
		});
	const { filename, content } = exportTheme(faint, "design-tokens");
	await upload(filename, content);
	await expect(page.getByText(`${filename} opened.`)).toBeVisible();
	await expect(page.getByRole("textbox", { name: "Theme name" })).toHaveValue(
		"faint",
	);
	await expect.poll(() => page.url()).toContain("theme=");
	expect(sharedTheme(page)).toEqual(faint);

	await upload("broken.json", "{");
	await expect(page.getByRole("alert")).toContainText(
		"broken.json could not be opened",
	);
	await expect(page.getByRole("textbox", { name: "Theme name" })).toHaveValue(
		"faint",
	);
});

test("a shared link is validated before it is used", async ({ page }) => {
	const encode = (value: unknown) =>
		Buffer.from(JSON.stringify(value)).toString("base64url");
	await open(page, encodeTheme({ name: "studio", radiusScale: 2 }));
	await expect(page.getByRole("slider", { name: "Corner radius" })).toHaveValue(
		"2",
	);
	await expect(page.getByRole("alert")).toHaveCount(0);

	for (const [shared, reason] of [
		[encode({ name: "x", accent: "red;}body{display:none" }), "theme.accent"],
		[
			encode({ name: "x", fonts: { body: ["a;}</style>"] } }),
			"Unsupported font family name",
		],
		[encode({ name: "x", script: "alert(1)" }), 'unknown field "script"'],
		["A".repeat(MAX_SHARED_LENGTH + 1), "too long"],
		["%3Cscript%3E", "unexpected characters"],
	] as const) {
		await open(page, shared);
		await expect(page.getByRole("alert")).toContainText(reason);
		await expect(page.getByRole("textbox", { name: "Theme name" })).toHaveValue(
			"canvas",
		);
	}
});

test("an invalid theme name is explained and not exported", async ({
	page,
}) => {
	await open(page);
	const name = page.getByRole("textbox", { name: "Theme name" });
	await name.fill("My theme");
	await expect(name).toHaveAttribute("aria-invalid", "true");
	await expect(
		page.getByRole("button", { name: "Download canvas.css" }),
	).toBeVisible();
	await name.fill("studio");
	await expect(
		page.getByRole("button", { name: "Download studio.css" }),
	).toBeVisible();
});

test("arrow keys reveal the entire focused format at narrow widths", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 240 });
	await open(page);
	const tabs = page.getByRole("tablist", { name: "Format" }).getByRole("tab");
	await tabs.first().focus();
	const count = await tabs.count();
	for (const key of ["ArrowRight", "ArrowLeft"]) {
		for (let i = 1; i < count; i++) {
			await page.keyboard.press(key);
			const tab = tabs.nth(key === "ArrowRight" ? i : count - i - 1);
			await expect(tab).toBeFocused();
			const width = await tab.evaluate(
				(el) => el.getBoundingClientRect().width,
			);
			await expect(tab).toBeInViewport({ ratio: 1 - 0.5 / width });
		}
	}
});

test("a phone shows one preview at a time without sideways scrolling", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page);
	const [light, dark] = ["Light", "Dark"].map((title) =>
		page.locator(`iframe[title="${title} preview"]`),
	);
	await expect(light as NonNullable<typeof light>).toBeVisible();
	await expect(dark as NonNullable<typeof dark>).toBeHidden();
	await page.getByRole("radio", { name: "Dark" }).check();
	await expect(light as NonNullable<typeof light>).toBeHidden();
	await expect(dark as NonNullable<typeof dark>).toBeVisible();
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		),
	).toBeLessThanOrEqual(0);
});

for (const colorScheme of ["light", "dark"] as const)
	for (const width of [1440, 390])
		test(`has no axe violations in ${colorScheme} at ${width}`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme });
			await page.setViewportSize({ width, height: 900 });
			await open(page, encodeTheme(faint));
			await expect(page.getByRole("button", { name: /^Fix/ })).toBeVisible();
			await page.getByText("All measured pairs").click();
			expect.soft(await violations(page), "editor").toEqual([]);
			await page.getByRole("button", { name: /^Fix/ }).click();
			await expect(status(page)).toHaveText(/^All/);
			for (const title of ["Light", "Dark"]) {
				if (width === 390)
					await page.getByRole("radio", { name: title }).check();
				expect
					.soft(await violations(await preview(page, title)), title)
					.toEqual([]);
			}
		});

test("every preset has no axe violations in both previews", async ({
	page,
}) => {
	await open(page);
	for (const name of ["Cobalt", "Ember", "Moss", "Mono"]) {
		const before = await variable(page, "Light", "--cv-color-primary-600");
		await page.getByRole("button", { name, exact: true }).click();
		await expect
			.poll(() => variable(page, "Light", "--cv-color-primary-600"))
			.not.toBe(before);
		for (const title of ["Light", "Dark"])
			expect
				.soft(await violations(await preview(page, title)), `${name} ${title}`)
				.toEqual([]);
	}
});
