import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("validate the organization address before saving", async ({ page }) => {
	await openLive(page, "/blocks/preview/organization-settings/");
	const address = page.getByLabel("Workspace address");
	await address.fill("Not valid");
	await address.press("Enter");
	await expect(address).toHaveAttribute("aria-invalid", "true");
	await address.fill("north-line");
	await page.getByLabel("Default project role").selectOption("Editor");
	await address.press("Enter");
	await expect(page.getByText("/workspaces/north-line")).toBeVisible();
	await expect(page.getByText("Workspace settings saved.")).toBeVisible();
});
