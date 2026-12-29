import { expect, test } from "@playwright/test";
import { violations } from "./axe";

for (const colorScheme of ["light", "dark"] as const)
	test.describe(colorScheme, () => {
		test.use({ baseURL: "http://localhost:4322", colorScheme });
		test.beforeEach(async ({ page }) => {
			await page.emulateMedia({ reducedMotion: "reduce" });
			await page.goto("/");
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		});

		test("the gallery has no axe violations", async ({ page }) => {
			expect(await violations(page)).toEqual([]);
		});

		test("popups open and close from the keyboard without axe violations", async ({
			page,
		}) => {
			test.slow();
			const triggers = page.locator("[aria-haspopup]:enabled");
			const count = await triggers.count();
			expect(count).toBeGreaterThan(0);
			for (let index = 0; index < count; index++) {
				const trigger = triggers.nth(index);
				const name = `popup ${index}: ${await trigger.evaluate((element) => element.outerHTML)}`;
				const combobox = (await trigger.getAttribute("role")) === "combobox";
				const header = trigger.locator(
					"xpath=ancestor::*[@role='columnheader']/descendant-or-self::*[@aria-keyshortcuts]",
				);
				const inHeader = (await header.count()) > 0;
				const opener = inHeader ? header : trigger;
				const key = combobox ? "ArrowDown" : "Enter";
				await opener.press(inHeader ? "Alt+ArrowDown" : key);
				await expect(trigger, name).toHaveAttribute("aria-expanded", "true");
				const popup = `#${await trigger.getAttribute("aria-controls")}`;
				await expect(page.locator(popup), name).toBeVisible();
				expect
					.soft(await violations(page, popup, "[aria-expanded=true]"), name)
					.toEqual([]);
				await page.keyboard.press("Escape");
				await expect(trigger, name).toHaveAttribute("aria-expanded", "false");
				await expect(opener, name).toBeFocused();
			}
		});
	});
