import { expect, test } from "@playwright/test";
import { violations } from "./axe";

const popupParts = 6;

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

		for (let part = 0; part < popupParts; part++)
			test(`popups open and close from the keyboard without axe violations, part ${part + 1} of ${popupParts}`, async ({
				page,
			}) => {
				const triggers = page.locator("[aria-haspopup]:enabled");
				const count = await triggers.count();
				expect(count).toBeGreaterThan(popupParts);
				for (let index = part; index < count; index += popupParts) {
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

		test("charts read point by point and as a table from the keyboard", async ({
			page,
		}) => {
			const charts = page.locator("#charts figure:has([role=group])");
			const count = await charts.count();
			expect(count).toBeGreaterThan(0);
			for (let index = 0; index < count; index++) {
				const chart = charts.nth(index);
				const toggle = chart.getByRole("button", { name: "Show as table" });
				const points = chart.getByRole("group").getByRole("img");
				const tip = chart.locator(".cv-chart-tip-title");
				await toggle.focus();
				await page.keyboard.press("Tab");
				await page.keyboard.press("Home");
				await page.keyboard.press("ArrowRight");
				await expect(points.nth(1)).toBeFocused();
				const name = await points.nth(1).getAttribute("aria-label");
				expect(name).toContain(await tip.textContent());
				await page.keyboard.press("End");
				await expect(points.last()).toBeFocused();
				await expect(tip).toBeInViewport({ ratio: 1 });
				await page.keyboard.press("Escape");
				await expect(tip).toHaveCount(0);
				await expect(points.last()).toBeFocused();
				await page.keyboard.press("ArrowLeft");
				await expect(tip).toBeVisible();
			}
			expect(await violations(page, "#charts")).toEqual([]);
			const section = page.locator("#charts");
			const first = section.locator("figure").first();
			const height = async () => (await first.boundingBox())?.height ?? 0;
			const drawn = await height();
			const toggles = section.getByRole("button", { name: "Show as table" });
			for (const toggle of await toggles.all()) await toggle.press("Enter");
			await expect(section.getByRole("table")).toHaveCount(
				await toggles.count(),
			);
			expect(await height()).toBeCloseTo(drawn, 0);
			expect(await violations(page, "#charts")).toEqual([]);
		});
	});
