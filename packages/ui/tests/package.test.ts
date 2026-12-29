import { expect, test } from "bun:test";
import { basename } from "node:path";
import { Glob } from "bun";
import { canvasCss } from "../../css/scripts/assemble";
import manifest from "../package.json";
import * as everything from "../src/index";

const source = new URL("../src/", import.meta.url).pathname;
const components = [...new Glob("*/*.tsx").scanSync(source)].sort();

test("every component has its own entry", () => {
	const entries = components.map((path) => {
		const module = path.replace(/\.tsx$/, "");
		return [`./${basename(module)}`, `./dist/${module}.js`] as const;
	});
	expect<Record<string, string>>(manifest.exports).toEqual({
		".": "./dist/index.js",
		"./styles.css": "./dist/styles.css",
		"./styles.min.css": "./dist/styles.min.css",
		"./package.json": "./package.json",
		...Object.fromEntries(entries),
	});
});

test("the index exports everything the entries do", async () => {
	const names = new Set(Object.keys(everything));
	for (const path of components)
		for (const name of Object.keys(await import(`${source}${path}`)))
			expect(names).toContain(name);
});

test("only stylesheets have side effects", () => {
	expect(manifest.sideEffects).toEqual(["**/*.css"]);
});

test("every class a component uses exists in the stylesheet", async () => {
	const css = await canvasCss();
	for (const path of components) {
		const text = await Bun.file(`${source}${path}`).text();
		for (const [name] of text.matchAll(/\bcv-[a-z]+(?:-{1,2}[a-z]+)*\b(?!-)/g))
			expect(css).toContain(`.${name}`);
	}
});
