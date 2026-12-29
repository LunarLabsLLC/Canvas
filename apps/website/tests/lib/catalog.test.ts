import { expect, test } from "bun:test";
import { canvasCss } from "../../../../packages/css/scripts/assemble";
import { examples } from "../../src/lib/examples";

test("every CSS component has a reference using only shipped classes", async () => {
	const css = await canvasCss();
	const classes = new Set(css.match(/(?<=\.)cv-[\w-]+/g));
	const components = [...classes].filter((name) => !name.includes("--"));
	const documented = examples.map(
		(example) => `cv-${example.title.toLowerCase()}`,
	);
	expect(documented.sort()).toEqual(components.sort());

	for (const { title, code, usage } of examples) {
		expect(code).toContain(`cv-${title.toLowerCase()}`);
		for (const name of `${code} ${usage}`.match(/cv-[\w-]+/g) ?? []) {
			expect(classes, title).toContain(name);
		}
	}
});
