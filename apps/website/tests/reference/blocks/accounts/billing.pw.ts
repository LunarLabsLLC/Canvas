import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("change receipt address and stop renewal", async ({ page }) => {
	await openLive(page, "/blocks/preview/billing/");
	const email = page.getByLabel("Send receipts to");
	await email.fill("billing@example.com");
	await email.press("Enter");
	await expect(page.getByText("Receipt address saved.")).toBeVisible();
	await page.getByRole("button", { name: /Stop renewal for/ }).press("Enter");
	await page
		.getByRole("alertdialog")
		.getByRole("button", { name: "Stop renewal" })
		.press("Enter");
	await expect(page.getByText("Ends 1 July 2026")).toBeVisible();
});
