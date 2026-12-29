import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("select across views, rename, delete, switch folder and upload", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/file-manager/");
	await page.getByRole("checkbox", { name: /Studio guide/ }).press("Space");
	await page.getByRole("button", { name: "Grid", exact: true }).press("Enter");
	await expect(
		page.getByRole("checkbox", { name: /Studio guide/ }),
	).toBeChecked();
	const input = page.getByLabel("File name", { exact: true });
	await input.fill("Book.pdf");
	await input.press("Enter");
	await page.getByRole("checkbox", { name: /Book.pdf/ }).press("Space");
	await page.getByRole("button", { name: "Delete Book.pdf" }).press("Enter");
	await page
		.getByRole("alertdialog")
		.getByRole("button", { name: "Delete" })
		.press("Enter");
	await expect(page.getByText("Book.pdf")).toHaveCount(0);
	await expect(page.getByRole("alertdialog")).toHaveCount(0);
	await page.getByRole("treeitem", { name: "Archive" }).press("Enter");
	await expect(page.getByText("No files in this folder.")).toBeVisible();
	await page.locator('input[type="file"]').setInputFiles({
		name: "notes.txt",
		mimeType: "text/plain",
		buffer: Buffer.from("draft"),
	});
	await page
		.getByRole("button", { name: "Upload", exact: true })
		.press("Enter");
	await expect(page.getByRole("checkbox", { name: /notes.txt/ })).toBeVisible();
});
