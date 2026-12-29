import { expect, test } from "@playwright/test";

test("the API playground only echoes requests through its preview handler", async ({
	page,
	context,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	const requests: string[] = [];
	await page.goto("/blocks/preview/api-playground/");
	await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
	page.on("request", (request) => requests.push(request.url()));
	await page.getByLabel("Request path").fill("/v1/labels");
	await page
		.getByLabel("Body", { exact: true })
		.fill("<strong>sample</strong>");
	const method = page.getByLabel("HTTP method");
	await method.selectOption("GET");
	await expect(page.getByText("GET has no request body.")).toBeVisible();
	await method.selectOption("POST");
	await page.getByText("Send request").press("Enter");
	await expect(page.getByRole("status")).toHaveText("HTTP 200");
	await expect(page.locator("pre")).toContainText("<strong>sample</strong>");
	await page.getByLabel("Copy code").press("Enter");
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toContain("/v1/labels");
	expect(requests).toEqual([]);
});
