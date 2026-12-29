import type { BrowserContext } from "@playwright/test";

export async function allowClipboard(context: BrowserContext) {
	const engine = context.browser()?.browserType().name();
	if (engine === "chromium")
		await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	if (engine !== "webkit") return;
	await context.addInitScript(() => {
		let written = "";
		const write = navigator.clipboard.writeText.bind(navigator.clipboard);
		navigator.clipboard.writeText = async (text) => {
			await write(text);
			written = text;
		};
		navigator.clipboard.readText = async () => written;
	});
}
