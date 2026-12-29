import { expect, test } from "@playwright/test";
import { allowClipboard } from "../../../clipboard";
import { openLive } from "../../../hydration";

test("CLI installation switches to direct execution and copies it", async ({
	page,
	context,
}) => {
	await allowClipboard(context);
	await openLive(page, "/blocks/preview/cli-install/");
	await page.getByRole("tab", { name: "Install globally" }).press("ArrowRight");
	await expect(page.getByRole("tabpanel")).toContainText(
		"npx @lunarlabs/canvas",
	);
	await page.getByLabel("Copy code").last().press("Enter");
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toBe("npx @lunarlabs/canvas --help");
});
