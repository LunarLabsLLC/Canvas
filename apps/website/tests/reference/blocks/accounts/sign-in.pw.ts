import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("sign-in validates, preserves the address and accepts a reset request", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/sign-in/");
	const email = page.getByLabel("Email address");
	await email.press("Enter");
	await expect(email).toHaveAttribute("aria-invalid", "true");
	await email.fill("demo@example.com");
	const mark = await page
		.locator("svg[data-step]")
		.evaluate((node) => node.getBoundingClientRect().bottom);
	await email.press("Enter");
	const password = page.locator('[autocomplete="current-password"]');
	await expect(password).toBeFocused();
	expect(
		await page
			.locator("h1")
			.evaluate((node) => node.getBoundingClientRect().top),
	).toBeGreaterThan(mark);
	await password.press("Escape");
	await expect(email).toHaveValue("demo@example.com");
	await email.press("Enter");
	await expect(password).toBeFocused();
	await page.getByText("Forgot password?").press("Enter");
	await page.getByText("Send reset link").press("Enter");
	await expect(page.getByRole("status")).toContainText("demo@example.com");
	await page.getByText("Back to sign in").press("Enter");
	await email.press("Enter");
	await password.fill("demo");
	await password.press("Enter");
	await expect(page.getByRole("status")).toContainText("Signed in as");
});
