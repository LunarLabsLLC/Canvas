import { expect, test } from "bun:test";
import { canvasCss } from "../../../../packages/css/scripts/assemble";
import { examples } from "../../src/lib/examples";

test("every CSS component has a reference using only shipped classes", async () => {
	const css = await canvasCss();
	const classes = new Set(css.match(/(?<=\.)cv-[\w-]+/g));
	const components = [...classes].filter((name) => !name.includes("--"));
	const documented = examples.flatMap((example) => example.classes);
	expect(documented.sort()).toEqual(components.sort());

	for (const { title, code, usage, classes: owned } of examples) {
		expect(code, title).toContain(String(owned[0]));
		for (const name of `${code} ${usage}`.match(/cv-[\w-]+/g) ?? []) {
			expect(classes, title).toContain(name);
		}
	}
});
