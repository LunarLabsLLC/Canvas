import { expect, test } from "@playwright/test";
import { openLive } from "../../../hydration";

test("invite a member and confirm revocation from the keyboard", async ({
	page,
}) => {
	await openLive(page, "/blocks/preview/user-management/");
	const input = page.getByLabel("Invite by email");
	await input.fill("lane@example.com");
	await input.press("Enter");
	const revoke = page.getByRole("button", { name: "Revoke lane@example.com" });
	await revoke.press("Enter");
	await page.keyboard.press("Escape");
	await expect(revoke).toBeFocused();
	await revoke.press("Enter");
	await page
		.getByRole("alertdialog")
		.getByText("Revoke", { exact: true })
		.press("Enter");
	await expect(revoke).toHaveCount(0);
});
