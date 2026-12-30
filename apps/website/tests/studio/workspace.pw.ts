import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";
import origins from "../../../../origins.json" with { type: "json" };
import { catalog } from "../../../playground/src/config/catalog";
import { violations } from "../accessibility/axe";
import { allowClipboard } from "../clipboard";

const button = (page: Page, name: string) =>
	page.getByRole("button", { name, exact: true });
const frame = (page: Page) => page.frameLocator('iframe[title="Live preview"]');
const open = async (page: Page) => {
	await page.goto("/studio/");
	await expect(frame(page).getByText("Publish")).toBeVisible();
};
test("edits, resizes and restores the saved preview", async ({ page }) => {
	await open(page);
	await page.getByLabel("Label", { exact: true }).fill("Save release");
	await page.getByLabel("Variant").selectOption("secondary");
	await button(page, "LG").click();
	await page.getByRole("switch", { name: "Disabled" }).click();
	for (const [title, width] of [
		["Phone", 390],
		["Tablet", 768],
		["Desktop", 1280],
	] as const) {
		await button(page, title).click();
		await expect(page.locator("iframe")).toHaveAttribute(
			"width",
			String(width),
		);
	}
	await page.keyboard.press("Control+s");
	await expect(page).toHaveURL(/#.+Save%20release/);
	await page.reload();
	const preview = frame(page).getByRole("button", { name: "Save release" });
	await expect(preview).toBeDisabled();
	await expect(preview).toHaveClass(/cv-button--secondary/);
	await expect(preview).toHaveClass(/cv-button--lg/);
	await page.getByLabel("Export format").selectOption("html");
	await expect(page.locator("pre")).toContainText("cv-button--secondary");
	await button(page, "Export").click();
	await expect(
		page.getByRole("dialog").getByLabel("Export format"),
	).toHaveValue("html");
	await page.keyboard.press("Escape");
	await button(page, "Reset properties").click();
	await expect(frame(page).getByText("Publish")).toBeVisible();
});

test("the first preview matches the live component", async ({ page }) => {
	await open(page);
	const preview = frame(page).locator("main");
	const first = await preview.innerHTML();
	await expect(frame(page).locator(".bounds")).toBeVisible();
	await page.getByLabel("Label", { exact: true }).fill("Save release");
	await expect(preview).toHaveText("Save release");
	await button(page, "Reset properties").click();
	await expect(preview).toHaveText("Publish");
	expect(await preview.innerHTML()).toBe(first);
	await expect(frame(page).locator(".bounds")).toHaveCount(1);
});

test("the preview loads only the font weights it shows", async ({ page }) => {
	const loaded = new Set<string>();
	page.on("response", (response) => {
		const [, face] = response.url().split("/studio/preview/fonts/");
		if (face) loaded.add(face);
	});
	await open(page);
	await expect(frame(page).locator(".bounds")).toHaveText(/\d+ × \d+/);
	await expect
		.poll(() => [...loaded].sort())
		.toEqual(["ibm-plex-mono-400.css", "inter-600.css"]);
	await button(page, "Edit theme").click();
	await page.getByRole("combobox", { name: "Body", exact: true }).click();
	await page.getByRole("option", { name: "IBM Plex Sans" }).click();
	await expect
		.poll(() =>
			[...loaded].filter((face) => face.startsWith("ibm-plex-sans")).sort(),
		)
		.toEqual([
			"ibm-plex-sans-400.css",
			"ibm-plex-sans-500.css",
			"ibm-plex-sans-600.css",
		]);
	await expect
		.poll(() =>
			frame(page)
				.locator("main")
				.evaluate(() =>
					[...document.fonts]
						.filter(({ status }) => status === "loaded")
						.map(({ family }) => family.replaceAll('"', "")),
				),
		)
		.toContain("IBM Plex Sans");
});

test("every component loads its own preview", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await open(page);
	const replies = await page.evaluateHandle(() => {
		const received: string[] = [];
		window.addEventListener("message", ({ data }) => received.push(data));
		return received;
	});
	const library = page.getByRole("complementary", { name: "Library" });
	let expected = 0;
	for (const { name, title } of catalog.Components) {
		if (name === "button") continue;
		await library.getByRole("button", { name: title, exact: true }).click();
		expected++;
		await expect
			.poll(async () => (await replies.jsonValue()).length, { message: name })
			.toBe(expected);
	}
	expect(new Set(await replies.jsonValue())).toEqual(new Set(["studio:ready"]));
	expect(errors).toEqual([]);
});

test("commands and exports work from the keyboard", async ({ page }) => {
	await open(page);
	await page.keyboard.press("Control+k");
	const palette = page.getByRole("dialog");
	await expect(palette).toBeVisible();
	await page.keyboard.type("progress");
	await page.keyboard.press("Enter");
	await expect(frame(page).getByRole("progressbar")).toBeVisible();
	await page.keyboard.press("Control+Shift+e");
	await expect(palette.getByRole("heading")).toHaveText("Export Progress");
	const download = page.waitForEvent("download");
	await button(page, "Download").click();
	const saved = await download;
	expect(saved.suggestedFilename()).toBe("progress.tsx");
	expect(await readFile(await saved.path(), "utf8")).toContain("<Progress");
	await page.keyboard.press("Escape");
	await expect(palette).toBeHidden();
});

test("shares the theme editor, motion controls and icon drawing", async ({
	page,
}) => {
	await open(page);
	await page.getByLabel("Label", { exact: true }).fill("Save draft");
	await button(page, "Edit theme").click();
	await button(page, "Ember").click();
	await expect(
		frame(page).getByRole("button", { name: "Save changes" }),
	).toBeVisible();
	await page.getByRole("slider", { name: "Corner radius" }).press("ArrowRight");
	await page.getByLabel("Export format").selectOption("design-tokens");
	await expect(page.locator("pre")).toContainText("ember");
	await button(page, "Components").click();
	await expect(frame(page).getByText("Save draft")).toBeVisible();
	await expect(page.locator("pre")).toContainText("--cv-radius-md");
	await button(page, "Motion").click();
	await button(page, "Particle field").click();
	await page.getByLabel("Particles").selectOption("240");
	await page.getByRole("switch", { name: "Reduce motion" }).click();
	await expect(frame(page).locator("[data-motion-reduced]")).toHaveAttribute(
		"data-motion-reduced",
		"always",
	);
	await expect(page.locator("pre")).toContainText("count={240}");
	await button(page, "Icons").click();
	await page.getByRole("searchbox").fill("heart");
	await button(page, "Heart").click();
	await page
		.getByRole("combobox", { name: "Style", exact: true })
		.selectOption("solid");
	await expect(page.getByRole("slider", { name: "Stroke" })).toHaveCount(0);
	await page.getByRole("slider", { name: "Size" }).press("ArrowRight");
	await expect(frame(page).getByRole("img", { name: "heart" })).toHaveAttribute(
		"src",
		/width%3D%2249/,
	);
	await expect(page.locator("pre")).toContainText('width="49"');
	await page.getByRole("searchbox").fill("layers");
	await button(page, "Layers").click();
	await expect(
		frame(page).getByRole("img", { name: "layers" }),
	).toHaveAttribute("src", /width%3D%2249/);
	await expect(page.getByRole("slider", { name: "Stroke" })).toHaveCount(0);
});

test("blocks hostile links, forged messages and same-origin access", async ({
	page,
}) => {
	await page.goto("/studio/#%7B%22v%22%3A0%7D");
	await expect(
		page.getByText(/unsupported studio link version/i),
	).toBeVisible();
	await expect(page.locator("iframe")).toHaveAttribute(
		"sandbox",
		"allow-scripts",
	);
	await expect(frame(page).getByText("Publish")).toBeVisible();
	expect(
		await page
			.locator("iframe")
			.evaluate(
				(element) => (element as HTMLIFrameElement).contentDocument === null,
			),
	).toBe(true);
	const policy = await frame(page)
		.locator('meta[http-equiv="Content-Security-Policy"]')
		.getAttribute("content");
	expect(policy).toContain("default-src 'none'");
	for (const sources of [
		"script-src 'self'",
		"style-src 'self' 'unsafe-inline'",
	])
		expect(policy).toContain(`${sources} ${origins.site}/studio/preview/;`);
	await page.evaluate(() =>
		window.postMessage("studio:error", location.origin),
	);
	await expect(page.getByRole("alert")).toHaveCount(0);
	await page.evaluate(() =>
		document
			.querySelector("iframe")
			?.contentWindow?.postMessage('{"v":1,"name":"<script>"}', "*"),
	);
	await expect(page.getByRole("alert")).toContainText("Preview unavailable");
	await expect(frame(page).getByText("Publish")).toBeVisible();
});

test("announces a copied link without moving focus", async ({
	page,
	context,
}) => {
	await allowClipboard(context);
	await open(page);
	const share = button(page, "Share");
	const notice = page.locator("output.notice");
	await expect(notice).toHaveAttribute("aria-live", "polite");
	await page.clock.install({ time: 0 });
	await page.clock.pauseAt(1000);
	await share.focus();
	await share.press("Enter");
	await expect(notice).toHaveText("Studio link copied.");
	await share.press("Enter");
	await expect(notice).toBeEmpty();
	await page.clock.runFor(100);
	await expect(notice).toHaveText("Studio link copied.");
	await expect(share).toBeFocused();
});

test("reports clipboard and download failures", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, "clipboard", { value: undefined });
		HTMLAnchorElement.prototype.click = () => {
			throw new Error("download unavailable");
		};
	});
	await open(page);
	await button(page, "Share").click();
	await expect(page.getByText(/Copy the address/)).toBeVisible();
	await expect(page.locator('output.notice[aria-live="polite"]')).toContainText(
		"Copy the address",
	);
	await button(page, "Copy code").click();
	await expect(page.getByText(/Could not copy/)).toHaveCount(1);
	await button(page, "Export").click();
	await button(page, "Download").click();
	await expect(page.getByText(/Download failed/)).toBeVisible();
});

for (const [width, height] of [
	[1440, 900],
	[390, 844],
] as const) {
	test(`keyboard and axe at ${width}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await open(page);
		for (const theme of ["light", "dark"]) {
			if (theme === "dark") await button(page, "Use dark mode").click();
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBe(width);
			expect.soft(await violations(page)).toEqual([]);
		}
		await page.keyboard.press("Control+k");
		await expect(page.getByRole("dialog")).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(page.getByRole("dialog")).toBeHidden();
		if (width === 390) {
			await button(page, "Button").click();
			await page.keyboard.type("slider");
			await page.keyboard.press("Enter");
			await expect(frame(page).getByRole("slider")).toBeVisible();
		}
	});
}
