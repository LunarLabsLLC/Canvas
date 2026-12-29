import { expect, test } from "@playwright/test";
import manifest from "../../package.json" with { type: "json" };

test("the site publishes the licenses of what it ships", async ({
	request,
}) => {
	const response = await request.get("/third-party-licenses.txt");
	expect(response.ok()).toBe(true);
	const lines = (await response.text()).split("\n");
	const fonts = Object.keys(manifest.dependencies).filter((name) =>
		name.startsWith("@fontsource/"),
	);
	expect(fonts).toHaveLength(6);
	for (const name of [...fonts, "astro", "react", "react-dom", "scheduler"])
		expect(lines.filter((line) => line === name)).toHaveLength(1);
});
