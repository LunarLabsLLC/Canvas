import { expect, test } from "@playwright/test";

test("pipeline selects the failure and opens queued and running jobs", async ({
	page,
}) => {
	await page.goto("/blocks/preview/pipeline/");
	for (const status of [
		"Queued",
		"Running",
		"Succeeded",
		"Failed",
		"Cancelled",
	])
		await expect(page.getByText(status, { exact: true }).first()).toBeVisible();
	await expect(page.locator("pre")).toContainText(
		"Process exited with code 1.",
	);
	await page.getByRole("button", { name: /Preview/ }).press("Space");
	await expect(page.locator("pre")).toContainText("Waiting");
	await page.getByRole("button", { name: /Build website/ }).press("Enter");
	await expect(page.locator("pre")).toContainText("Rendering pages");
});
