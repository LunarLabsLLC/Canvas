import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("change the password and sign out another device", async ({ page }) => {
	await openLive(page, "/blocks/preview/security-center/");
	await page.getByLabel("Current password", { exact: true }).fill("sample");
	const next = page.getByLabel("New password", { exact: true });
	await next.fill("sample2");
	await next.press("Enter");
	await expect(next).toHaveValue("");
	await page
		.getByRole("button", { name: "Sign out Safari on iPhone" })
		.press("Enter");
	await page
		.getByRole("alertdialog")
		.getByRole("button", { name: "Sign out" })
		.press("Enter");
	await expect(page.getByText("Safari on iPhone")).toHaveCount(0);
	await expect(page.getByText("This device")).toBeVisible();
});
