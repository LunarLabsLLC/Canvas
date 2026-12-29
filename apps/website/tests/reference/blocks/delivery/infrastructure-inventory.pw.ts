import { expect, test } from "@playwright/test";

test("infrastructure inventory filters resource health and owner", async ({
	page,
}) => {
	await page.goto("/blocks/preview/infrastructure-inventory/");
	await page.getByRole("switch", { name: "Needs attention" }).press("Space");
	await expect(page.getByRole("rowheader")).toHaveCount(2);
	await page.getByRole("searchbox").fill("Media");
	await expect(page.getByRole("rowheader")).toContainText("image-01");
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(page.getByRole("rowheader")).toContainText("Toronto");
	await expect(page.getByRole("gridcell").first()).toContainText("Offline");
});
