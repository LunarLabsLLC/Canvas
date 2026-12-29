import { expect, test } from "@playwright/test";
import { openLive } from "../../hydration";

test("the search input draws no second clear control over its text", async ({
	page,
}) => {
	await openLive(page, "/docs/react/search-input/");
	const input = page.locator(".stage input[type=search]").first();
	await input.fill("Noor");
	const box = await input.boundingBox();
	const padding = await input.evaluate((element) =>
		Number.parseFloat(getComputedStyle(element).paddingInlineEnd),
	);
	expect(box).not.toBeNull();
	if (!box) return;
	await input.click({
		position: { x: box.width - padding - 8, y: box.height / 2 },
	});
	await expect(input).toHaveValue("Noor");
});
