import { expect, test } from "@playwright/test";
import { openLive } from "../hydration";

for (const path of ["/", "/icons/", "/themes/", "/studio/"])
	test(`${path} runs no script it was not built with`, async ({ page }) => {
		await openLive(page, path);
		const refused = await page.evaluate(async () => {
			const directives: string[] = [];
			document.addEventListener("securitypolicyviolation", (event) =>
				directives.push(event.effectiveDirective),
			);
			const inline = document.createElement("script");
			inline.textContent = "document.title = 'inline'";
			const outside = document.createElement("script");
			outside.src = "https://example.com/outside.js";
			const image = document.createElement("img");
			image.src = "https://example.com/pixel.png";
			const handler = document.createElement("div");
			handler.setAttribute("onclick", "document.title = 'handler'");
			document.body.append(inline, outside, image, handler);
			handler.click();
			await new Promise((resolve) => setTimeout(resolve, 200));
			return directives.sort();
		});
		expect(refused).toEqual([
			"img-src",
			"script-src-attr",
			"script-src-elem",
			"script-src-elem",
		]);
		await expect(page).not.toHaveTitle(/inline|handler/);
	});
