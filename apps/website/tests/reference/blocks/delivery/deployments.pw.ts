import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("deployments filter by environment and disclose a failed rollout", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/deployments/");
	for (const status of [
		"Queued",
		"Running",
		"Succeeded",
		"Failed",
		"Cancelled",
	])
		await expect(page.getByText(status, { exact: true })).toBeVisible();
	await page.getByRole("combobox", { name: "Environment" }).press("Enter");
	await page.getByRole("combobox", { name: "Environment" }).press("End");
	await page.getByRole("combobox", { name: "Environment" }).press("Enter");
	await expect(page.locator("summary")).toHaveCount(3);
	await page.locator("summary").filter({ hasText: "Image API" }).press("Enter");
	await expect(page.locator("pre:visible")).toContainText(
		"Readiness check failed.",
	);
});
