import { expect, test } from "@playwright/test";
import blocks from "../../src/generated/blocks.json" with { type: "json" };
import { openLive } from "../hydration";

for (const { title, href, category, section } of blocks) {
	if (category === "marketing") continue;
	test(`${title} can show a pending, empty or failed feed and recover`, async ({
		page,
	}) => {
		await page.goto(href);
		const frame = page.frameLocator("iframe");
		const select = page.getByRole("combobox", { name: "State" });
		await select.selectOption("loading");
		await expect(frame.locator("[aria-busy=true]")).toBeVisible();
		await select.selectOption("empty");
		await expect(frame.getByRole("status")).toContainText("No ");
		await select.selectOption("error");
		await expect(frame.getByRole("alert")).toContainText("Couldn’t load");
		await frame.getByRole("button", { name: "Try again" }).click();
		await expect(select).toHaveValue(
			section === "monitoring" ? "degraded" : "ready",
		);
		await expect(frame.locator(".cb-notice")).toHaveCount(0);
		await expect(
			frame
				.getByRole("heading", { level: section === "monitoring" ? 2 : 1 })
				.first(),
		).toBeVisible();
	});
}

test("triage an incident and isolate affected services", async ({ page }) => {
	await openLive(page, "/blocks/preview/operations-dashboard/");
	await page.getByRole("button", { name: "Acknowledge" }).click();
	await expect(page.getByText("Acknowledged")).toBeVisible();
	await page.getByRole("button", { name: "Affected only (2)" }).press("Enter");
	await expect(page.getByRole("rowheader")).toHaveCount(2);
	await page.getByRole("button", { name: "p95" }).click();
	await expect(page.getByRole("rowheader").first()).toContainText("Upload API");
});

test("inspect capacity and filter the service grid on a phone", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openLive(page, "/blocks/preview/service-monitor/");
	const grid = page.getByRole("grid");
	await expect
		.poll(() => grid.evaluate((node) => node.scrollWidth - node.clientWidth))
		.toBe(0);
	await page.getByRole("searchbox").fill("Paris");
	await expect(grid.getByRole("rowheader")).toHaveCount(2);
	await page.getByLabel("Capacity region").selectOption("Paris");
	await expect(page.getByText("61%", { exact: true }).first()).toBeVisible();
	await page.getByRole("button", { name: "Show as table" }).press("Enter");
	await expect(page.getByRole("table").getByRole("rowheader")).toHaveCount(12);
});

test("a recovery check updates completion in the incident room", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/incident-room/");
	await page.getByRole("checkbox").first().press("Space");
	await expect(page.getByRole("status")).toHaveText("1 of 3 complete");
});
