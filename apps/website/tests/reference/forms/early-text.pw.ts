import { expect, type Page, test } from "@playwright/test";
import { hydrated } from "../../hydration";

async function openBeforeReact(page: Page, path: string) {
	await page.addInitScript(() => {
		const define = customElements.define.bind(customElements);
		const ready = new Promise((resolve) => addEventListener("react", resolve));
		customElements.define = (...island) => {
			ready.then(() => define(...island));
		};
	});
	await page.goto(path, { waitUntil: "commit" });
	return async () => {
		await page.evaluate(() => dispatchEvent(new Event("react")));
		await hydrated(page);
	};
}

for (const [name, label, text] of [
	["otp-input", "Verification code", "482"],
	["tags-input", "Keywords", "app"],
	["combobox", "Region", "Hel"],
	["data-grid", "Filter Region", "lon"],
] as const) {
	test(`${name} keeps text typed before React starts`, async ({ page }) => {
		const startReact = await openBeforeReact(page, `/docs/react/${name}/`);
		const stage = page.locator(".stage").first();
		const control = stage.getByLabel(label).first();
		await control.fill(text);
		await startReact();
		await expect(control).toHaveValue(text);
		await expect(control).toBeFocused();
		if (name === "otp-input")
			await expect(stage.locator(".cv-otp-slots")).toHaveText(text);
		if (name === "data-grid")
			await expect(stage.getByText("Ashburn")).toHaveCount(0);
	});
}

test("the app receives text typed before React starts", async ({ page }) => {
	const startReact = await openBeforeReact(
		page,
		"/blocks/preview/api-playground/",
	);
	const path = page.getByLabel("Request path");
	const body = page.getByLabel("Body", { exact: true });
	await path.fill("/v1/early");
	await body.fill('{ "name": "Early" }');
	await startReact();
	await expect(path).toHaveValue("/v1/early");
	await expect(body).toHaveValue('{ "name": "Early" }');
	await page.getByText("Send request").press("Enter");
	await expect(page.locator("pre")).toContainText("Early");
});

test("a control left before React starts commits its text", async ({
	page,
}) => {
	const startReact = await openBeforeReact(page, "/docs/react/date-picker/");
	const stage = page.locator(".stage").first();
	const due = stage.getByLabel("Due date").first();
	await due.fill("2026-12-29");
	await due.press("Tab");
	await startReact();
	await expect(stage.locator("input[name=due]")).toHaveValue("2026-12-29");
	await expect(due).not.toBeFocused();
});
