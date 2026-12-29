import { expect, test } from "@playwright/test";
import { allowClipboard } from "../../../clipboard";
import { openLive } from "../../../hydration";

test("terminal renders markup as text and copies the transcript", async ({
	page,
	context,
}) => {
	await allowClipboard(context);
	await openLive(page, "/blocks/preview/terminal/");
	const input = page.getByLabel("Command");
	await input.fill("<em>notes</em>");
	await input.press("Enter");
	await expect(page.locator("pre")).toContainText("<em>notes</em>");
	await expect(page.locator("pre em,pre h1")).toHaveCount(0);
	await page.getByLabel("Copy output").press("Enter");
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toContain("<em>notes</em>");
});
