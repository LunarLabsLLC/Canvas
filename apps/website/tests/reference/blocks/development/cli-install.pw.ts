import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("CLI installation switches to direct execution and copies it", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await openLive(page, "/blocks/preview/cli-install/");
	await page.getByRole("tab", { name: "Install globally" }).press("ArrowRight");
	await expect(page.getByRole("tabpanel")).toContainText("node packages/cli");
	await page.getByLabel("Copy code").last().press("Enter");
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toBe("node packages/cli/dist/canvas.js --help");
});
