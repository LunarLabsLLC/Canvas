import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("edit a project and archive a filtered group", async ({ page }) => {
	await openLive(page, "/blocks/preview/admin-panel/");
	await page.getByRole("checkbox", { name: /Atlas/ }).press("Space");
	const name = page.getByLabel("Project name");
	await name.fill("Atlas maps");
	await name.press("Enter");
	await expect(
		page.getByRole("rowheader", { name: "Atlas maps" }),
	).toBeVisible();
	await page.getByRole("searchbox").fill("Editorial");
	await page.getByRole("checkbox", { name: "Select all rows" }).press("Space");
	await page.getByRole("button", { name: "Archive 2 selected" }).press("Enter");
	await page
		.getByRole("alertdialog")
		.getByRole("button", { name: "Archive" })
		.press("Enter");
	await expect(page.getByText("No matching projects.")).toBeVisible();
	await page.getByLabel("Project status").selectOption("Archived");
	await expect(page.getByRole("rowheader")).toHaveCount(3);
});
