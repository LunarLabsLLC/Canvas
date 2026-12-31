import { expect, test } from "@playwright/test";
import reference from "../../src/generated/reference.json" with {
	type: "json",
};
import { allowClipboard } from "../clipboard";
import { openLive } from "../hydration";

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
		await openLive(page, `/docs/react/${name}/`);
		await expect(
			page.getByRole("heading", { level: 1, name: title, exact: true }),
		).toBeVisible();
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

test("phone documentation menus stay separate with double-size text", async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 844 });
	await openLive(page, "/docs/react/dialog/");
	await page.addStyleTag({ content: "html { font-size: 200% }" });
	await page.evaluate(() => document.fonts.ready);
	const guides = page.getByRole("button", { name: "Documentation" });
	const contents = page.getByRole("button", { name: "On this page" });
	expect(
		await contents.evaluate((node) => node.getBoundingClientRect().top),
	).toBeGreaterThanOrEqual(
		await guides.evaluate((node) => node.getBoundingClientRect().bottom),
	);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	);
});

test("previews are live and the theme select restyles them", async ({
	page,
}) => {
	await openLive(page, "/docs/react/dialog/");
	const trigger = page.getByRole("button", { name: "Rename project" });
	await trigger.focus();
	const firstFocus = await page.evaluateHandle(() => {
		const linked: string[] = [];
		document.addEventListener(
			"focusin",
			({ target }) => {
				const dialog = target instanceof Element && target.closest("dialog");
				if (!dialog) return;
				for (const name of ["aria-labelledby", "aria-describedby"]) {
					const id = dialog.getAttribute(name);
					if (id) linked.push(document.getElementById(id)?.textContent ?? "");
				}
			},
			{ once: true },
		);
		return linked;
	});
	await trigger.press("Enter");
	const dialog = page.getByRole("dialog", { name: "Rename project" });
	await expect(dialog.getByRole("textbox", { name: "Name" })).toBeFocused();
	expect(await firstFocus.jsonValue()).toEqual([
		"Rename project",
		"Everyone sees the new name.",
	]);
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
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
	await allowClipboard(context);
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
	const search = page.getByRole("searchbox", { name: "Search Canvas" });
	const trigger = page.getByRole("button", { name: /^Search/ }).first();
	await page.evaluate(() => {
		const dialog = document.querySelector("#search");
		dialog?.addEventListener(
			"focusin",
			() => {
				dialog.querySelector("button")?.focus();
			},
			{ once: true },
		);
	});
	await trigger.press("Enter");
	await page.evaluate(() => new Promise(requestAnimationFrame));
	await expect(
		page.getByRole("button", { name: "Close search" }),
	).toBeFocused();
	await page.keyboard.press("Escape");
	await trigger.press("Enter");
	await expect(search).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(trigger).toBeFocused();
	await trigger.press("Enter");
	await expect(search).toBeFocused();
	await page.keyboard.type("icons");
	await page.keyboard.press("Control+k");
	await expect(trigger).toBeFocused();
	await page.keyboard.press("Control+k");
	await expect(search).toBeFocused();
	await page.keyboard.type("react dialogactions");
	await expect(search).toHaveValue("react dialogactions");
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
