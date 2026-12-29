import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("package registry follows the selected version and search", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/package-registry/");
	const version = page.getByRole("combobox", { name: "Version" });
	await version.press("Enter");
	await version.press("ArrowDown");
	await version.press("Enter");
	await expect(page.locator("pre")).toContainText("atlas-1.3.0");
	await page.getByRole("searchbox").fill("ink");
	await expect(page.locator("pre")).toContainText("ink-3.0.1");
	await page.getByRole("searchbox").fill("missing");
	await expect(page.getByText("No matching packages.")).toBeVisible();
});
