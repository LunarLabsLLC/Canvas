import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import origins from "../../../../origins.json" with { type: "json" };

function button(page: Page, name: string) {
	return page.getByRole("button", { name, exact: true });
}

async function download(page: Page, label: string, filename: string) {
	const event = page.waitForEvent("download");
	await button(page, label).click();
	const file = await event;
	expect(file.suggestedFilename()).toBe(filename);
	return file.path();
}

test.beforeEach(async ({ page }) => {
	await page.goto("/icons/");
});

test("search, category, style, suggestions and shareable state", async ({
	page,
}) => {
	await page.keyboard.press("/");
	const input = page.getByRole("searchbox", { name: "Search icons" });
	await expect(input).toBeFocused();
	await input.pressSequentially("pulse");
	await expect(button(page, "activity")).toBeVisible();
	await page.getByRole("button", { name: /^Charts /i }).click();
	await input.fill("realtime");
	await page
		.getByRole("group", { name: "Icon style" })
		.getByText("sharp")
		.click();
	await expect(button(page, "activity").locator("svg")).toHaveAttribute(
		"stroke-linecap",
		"square",
	);
	const url = new URL(page.url());
	expect(Object.fromEntries(url.searchParams)).toMatchObject({
		category: "charts",
		q: "realtime",
		style: "sharp",
	});
	await page.reload();
	await expect(input).toHaveValue("realtime");
	await expect(page.getByRole("radio", { name: "sharp" })).toBeChecked();
	await input.fill("magniferrr");
	await expect(page.getByText("No matching icons")).toBeVisible();
	await button(page, "Clear filters").click();
	await input.fill("magniferrr");
	await button(page, "magnifier").click();
	await expect(button(page, "search")).toBeVisible();
	await page.keyboard.press("Escape");
	await input.fill("srch");
	await expect(button(page, "search")).toBeVisible();
});

test("roving focus follows columns, Space selects and Enter opens details", async ({
	page,
}) => {
	const grid = page.locator("#icon-grid");
	const cells = grid.getByRole("button");
	await page.keyboard.press("/");
	await page.keyboard.press("ArrowDown");
	await expect(cells.first()).toBeFocused();
	await page.keyboard.press("ArrowRight");
	await expect(cells.nth(1)).toBeFocused();
	const before = await cells.nth(1).boundingBox();
	await page.keyboard.press("ArrowDown");
	const after = await grid.locator(":focus").boundingBox();
	expect(after?.x).toBe(before?.x);
	expect(after?.y).toBeGreaterThan(before?.y ?? 0);
	await page.keyboard.press("ArrowLeft");
	await page.keyboard.press("ArrowUp");
	await expect(cells.first()).toBeFocused();
	await page.keyboard.press("Space");
	await expect(cells.first()).toHaveAttribute("aria-pressed", "true");
	await page.keyboard.press("Enter");
	await expect(page.locator("#icon-title")).toHaveText(
		await cells.first().innerText(),
	);
	await expect(page.locator("#aliases")).toBeVisible();
	await expect(page.locator("#tags")).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(cells.first()).toBeFocused();
	await page.keyboard.press("Space");
	await expect(page.getByLabel("Selection", { exact: true })).toBeHidden();
});

test("copy and download use the preview settings, with the CDN pattern", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await button(page, "arrow-left").click();
	await page.getByRole("slider", { name: "Size" }).press("ArrowRight");
	await page.getByRole("slider", { name: "Stroke" }).press("ArrowRight");
	await page.getByLabel("Colour", { exact: true }).fill("#c45040");
	const previews = page.locator(".samples svg");
	await expect(previews).toHaveCount(2);
	for (const preview of await previews.all()) {
		await expect(preview).toHaveAttribute("width", "33");
		await expect(preview).toHaveAttribute("stroke-width", "1.75");
		await expect(preview).toHaveAttribute("stroke", "#c45040");
	}
	const copy = async (label: string) => {
		await button(page, label).click();
		await expect(page.locator(".feedback")).toHaveText("Copied to clipboard");
		return page.evaluate(() => navigator.clipboard.readText());
	};
	expect(await copy("Copy import")).toBe(
		'import { ArrowLeft } from "@lunarlabs/canvas-icons/react";',
	);
	expect(await copy("Copy JSX")).toBe(
		'<ArrowLeft variant="linear" size={33} color="#c45040" strokeWidth={1.75} />',
	);
	const svg = await copy("Copy SVG");
	expect(svg).toContain('stroke="#c45040"');
	expect(
		await readFile(
			await download(page, "Download SVG", "arrow-left-linear.svg"),
			"utf8",
		),
	).toBe(svg);
	for (const scale of [1, 2]) {
		await page.getByLabel("PNG scale").selectOption(String(scale));
		const file = await download(
			page,
			"Download PNG",
			`arrow-left-linear@${scale}x.png`,
		);
		const bitmap = sharp(file);
		expect(await bitmap.metadata()).toMatchObject({
			width: 33 * scale,
			height: 33 * scale,
		});
		expect((await bitmap.stats()).channels[3]?.max).toBeGreaterThan(0);
	}
	if (origins.cdn.startsWith("http://localhost")) {
		await expect(page.getByText(/^CDN/)).toHaveCount(0);
	} else {
		await page.getByText(/^CDN/).click();
		expect(await copy("Copy CDN URL pattern")).toBe(
			`${origins.cdn}/<version>/icons/linear/arrow-left.svg`,
		);
	}
	await page
		.getByRole("group", { name: "Icon style" })
		.getByText("solid")
		.click();
	await expect(page.locator("#icon-stroke")).toBeHidden();
	expect(await copy("Copy JSX")).not.toContain("strokeWidth");
	expect(await copy("Copy SVG")).not.toContain("stroke-width");
});

test("mobile selection survives filtering and exports every chosen style", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await button(page, "archive").click();
	const switcher = page
		.getByRole("dialog")
		.getByRole("group", { name: "Icon style" });
	await switcher.getByText("rounded").click();
	await expect(page.locator(".samples svg").first()).toHaveAttribute(
		"stroke-linecap",
		"round",
	);
	await switcher.getByText("linear").click();
	await button(page, "Select icon").click();
	await page.keyboard.press("Escape");
	await button(page, "Select").click();
	await button(page, "activity").click();
	await page.getByLabel("Category", { exact: true }).selectOption("files");
	await page.reload();
	await expect(page.getByText("2 selected")).toBeVisible();
	await expect(button(page, "archive")).toHaveAttribute("aria-pressed", "true");
	const dialog = page.getByRole("dialog");
	for (const format of ["svg", "png2", "sprite"]) {
		await button(page, "Export").click();
		await dialog.getByRole("checkbox", { name: "solid" }).check();
		await dialog.getByLabel("Format").selectOption(format);
		if (format === "sprite") {
			const file = await download(page, "Download sprite", "canvas-sprite.svg");
			const sprite = await readFile(file, "utf8");
			const ids = await page.evaluate((source) => {
				const doc = new DOMParser().parseFromString(source, "image/svg+xml");
				return Array.from(
					doc.querySelectorAll("symbol"),
					(symbol) => symbol.id,
				);
			}, sprite);
			expect(ids.sort()).toEqual([
				"linear-activity",
				"linear-archive",
				"solid-activity",
				"solid-archive",
			]);
			continue;
		}
		const zip = await download(page, "Download ZIP", "canvas-icons.zip");
		const ext = format === "svg" ? "svg" : "png";
		const files = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" })
			.trim()
			.split("\n");
		expect(files.sort()).toEqual(
			[
				"linear/activity",
				"linear/archive",
				"solid/activity",
				"solid/archive",
			].map((name) => `${name}.${ext}`),
		);
		for (const file of files) {
			const data = execFileSync("unzip", ["-p", zip, file]);
			if (format === "svg") {
				expect(data.toString()).toContain(
					file.startsWith("solid/")
						? 'fill="currentColor"'
						: 'stroke="currentColor"',
				);
			} else {
				expect(await sharp(data).metadata()).toMatchObject({
					width: 64,
					height: 64,
				});
			}
		}
	}
	await button(page, "Clear").click();
	expect(new URL(page.url()).searchParams.has("selected")).toBe(false);
});

test("input through results layout stays within one frame", async ({
	page,
}) => {
	const field = page.getByRole("searchbox", { name: "Search icons" });
	const measurements = await page.evaluateHandle(() => {
		const grid = document.querySelector("#icon-grid");
		const samples: number[] = [];
		let start = 0;
		document.addEventListener(
			"input",
			() => {
				start = performance.now();
			},
			true,
		);
		document.addEventListener("input", () => {
			grid?.getBoundingClientRect();
			samples.push(performance.now() - start);
		});
		return samples;
	});
	for (const query of [
		"activity",
		"search",
		"arrow-left",
		"pulse",
		"magnifier",
		"zzzzz",
	]) {
		await field.pressSequentially(query);
		await field.selectText();
		await field.press("Backspace");
	}
	const samples = (await measurements.jsonValue()).sort((a, b) => a - b);
	const p95 = samples[Math.floor(samples.length * 0.95)];
	process.stdout.write(
		`${samples.length} inputs, p95 ${p95?.toFixed(1)} ms, max ${samples.at(-1)?.toFixed(1)} ms\n`,
	);
	expect(p95).toBeLessThan(16);
});
