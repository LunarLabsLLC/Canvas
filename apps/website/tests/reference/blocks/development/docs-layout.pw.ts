import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("read the next documentation topic on desktop and phone", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/docs-layout/");
	await page.getByRole("tab", { name: "List projects" }).press("ArrowDown");
	await expect(
		page.getByRole("heading", { name: "Get project" }),
	).toBeVisible();
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(page.getByRole("tablist")).toHaveAttribute(
		"aria-orientation",
		"horizontal",
	);
	await page.getByRole("tab", { name: "Get project" }).press("ArrowRight");
	await expect(page.getByRole("tabpanel")).toContainText("POST /v1/projects");
	await page.setViewportSize({ width: 320, height: 240 });
	await page.keyboard.press("ArrowLeft");
	await page.keyboard.press("ArrowRight");
	const create = page.getByRole("tab", { name: "Create project" });
	await expect(create).toBeFocused();
	await expect(create).toBeInViewport({ ratio: 1 });
});
