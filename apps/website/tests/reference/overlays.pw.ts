import { expect, type Page, test } from "@playwright/test";

const panels = [
	["/docs/css/menu/", "actions", "centre"],
	["/docs/css/popover/", "storage", "centre"],
	["/docs/css/select/", "assignee", "centre"],
	["/docs/css/navigation-menu/", "platform", "start"],
] as const;
const dialogs = [
	["/docs/css/dialog/", "rename"],
	["/docs/css/drawer/", "filters"],
	["/docs/css/command-palette/", "palette"],
] as const;

const opener = (page: Page, id: string) =>
	page.locator(
		`.stage :is([popovertarget="${id}"], [commandfor="${id}"]:not([command=close]))`,
	);

async function expectUnderButton(
	page: Page,
	id: string,
	align: "centre" | "start",
) {
	const button = await opener(page, id).boundingBox();
	const panel = await page.locator(`#${id}`).boundingBox();
	expect(button && panel).not.toBeNull();
	if (!button || !panel) return;
	expect(panel.y - button.y - button.height).toBeCloseTo(4, 0);
	const offset =
		align === "start"
			? panel.x - button.x - 4
			: panel.x + panel.width / 2 - button.x - button.width / 2;
	expect(Math.abs(offset)).toBeLessThan(1);
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

for (const [path, id, align] of panels)
	test(`the ${id} panel opens under its button and gives focus back`, async ({
		page,
	}) => {
		await page.goto(path);
		await opener(page, id).press("Enter");
		await expect(page.locator(`#${id}`)).toBeVisible();
		await expectUnderButton(page, id, align);
		await page.keyboard.press("Escape");
		await expect(page.locator(`#${id}`)).toBeHidden();
		await expect(opener(page, id)).toBeFocused();
	});

for (const [path, id] of dialogs)
	test(`the ${id} dialog opens modally and gives focus back`, async ({
		page,
	}) => {
		await page.goto(path);
		await opener(page, id).press("Enter");
		const dialog = page.locator(`dialog#${id}`);
		await expect(dialog).toBeVisible();
		expect(
			await dialog.evaluate(
				(element) =>
					element.matches(":modal") && element.contains(document.activeElement),
			),
		).toBe(true);
		await page.keyboard.press("Escape");
		await expect(dialog).toBeHidden();
		await expect(opener(page, id)).toBeFocused();
	});

test.describe("in a browser without commandfor and position-area", () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			Reflect.deleteProperty(HTMLButtonElement.prototype, "commandForElement");
			const supports = CSS.supports.bind(CSS);
			Reflect.set(
				CSS,
				"supports",
				(property: string, value?: string) =>
					property !== "position-area" &&
					(value === undefined
						? supports(property)
						: supports(property, value)),
			);
			for (const method of ["showModal", "close"] as const) {
				const run = HTMLDialogElement.prototype[method];
				HTMLDialogElement.prototype[method] = function () {
					this.dataset.scripted = method;
					run.call(this);
				};
			}
		});
	});

	for (const [path, id, align] of panels)
		test(`script places the ${id} panel under its button`, async ({ page }) => {
			await page.goto(path);
			await page.addStyleTag({
				content: "[popover] { position-area: none !important; }",
			});
			await opener(page, id).press("Enter");
			await expect(page.locator(`#${id}`)).toBeVisible();
			await expectUnderButton(page, id, align);
		});

	test("script opens and closes a dialog for its command buttons", async ({
		page,
	}) => {
		await page.goto("/docs/css/drawer/");
		const dialog = page.locator("dialog#filters");
		await opener(page, "filters").click();
		await expect(dialog).toBeVisible();
		await expect(dialog).toHaveAttribute("data-scripted", "showModal");
		await dialog.locator("[command=close]").first().click();
		await expect(dialog).toBeHidden();
		await expect(dialog).toHaveAttribute("data-scripted", "close");
	});
});
