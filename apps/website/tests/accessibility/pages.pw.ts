import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLive } from "../hydration";
import { violations } from "./axe";

const dist = new URL("../../dist/", import.meta.url);
const pages = readdirSync(dist, { encoding: "utf8", recursive: true })
	.filter((file) => file.endsWith(".html"))
	.map((file) => `/${file.replace(/index\.html$/, "")}`)
	.sort();
const interleaved = [
	...Map.groupBy(pages, (_, index) => index % 10).values(),
].flat();

for (const path of interleaved)
	test(`${path} has no axe violations and loads within its policy`, async ({
		page,
	}) => {
		const refused: string[] = [];
		page.on("console", (message) => {
			if (message.text().includes("Content Security Policy"))
				refused.push(message.text());
		});
		await openLive(page, path);
		await expect
			.soft(
				async () => expect(await violations(page)).toEqual([]),
				"light desktop",
			)
			.toPass({ timeout: 5_000 });
		await page.emulateMedia({ colorScheme: "dark" });
		await page.setViewportSize({ width: 390, height: 844 });
		expect.soft(await violations(page), "dark phone").toEqual([]);
		expect(refused).toEqual([]);
	});
