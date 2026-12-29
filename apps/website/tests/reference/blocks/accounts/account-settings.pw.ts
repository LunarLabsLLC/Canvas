import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("save an account profile and email preferences", async ({ page }) => {
	await openLive(page, "/blocks/preview/account-settings/");
	await page.getByLabel("Display name").fill("Robin Park");
	const digest = page.getByRole("switch", { name: "Weekly project digest" });
	await digest.press("Space");
	await expect(digest).not.toBeChecked();
	await page.getByLabel("Email address").press("Enter");
	await expect(page.getByRole("heading", { name: "Robin Park" })).toBeVisible();
	await expect(page.getByRole("status")).toHaveText("Account settings saved.");
});
