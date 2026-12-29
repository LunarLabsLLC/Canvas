import { expect, test } from "bun:test";
import { semantic } from "../../src/color/semantic";
import { tokensStudio } from "../../src/emit/tokens-studio";
import { designTokens, walk } from "../../src/emit/tree";

const references = (value: unknown) =>
	[...JSON.stringify(value).matchAll(/"\{([^}]+)\}"/g)].map(([, path]) => path);

test("design token aliases point at existing tokens", () => {
	const paths = new Set(
		[...walk(designTokens)].map(([path]) => path.join(".")),
	);
	const used = references(designTokens);
	expect(used.length).toBeGreaterThan(0);
	expect(used.filter((path) => !paths.has(path ?? ""))).toEqual([]);
});

test("design token names avoid reserved characters", () => {
	for (const [path] of walk(designTokens))
		for (const name of path) expect(name).toMatch(/^[^${}.][^{}.]*$/);
});

test("Tokens Studio sets, themes and references agree", () => {
	const { $metadata, $themes, ...sets } = tokensStudio(undefined, {
		light: semantic,
		"high-contrast-light": semantic,
	});
	expect(Object.keys(sets)).toEqual($metadata.tokenSetOrder);
	expect($themes.map(({ name }) => name)).toEqual([
		"Light",
		"High contrast light",
	]);
	expect($themes.map((theme) => Object.keys(theme.selectedTokenSets))).toEqual([
		["primitives", "light"],
		["primitives", "high-contrast-light"],
	]);
	for (const path of references(sets)) {
		const target = (path ?? "")
			.split(".")
			.reduce<unknown>(
				(node, name) => (node as Record<string, unknown> | undefined)?.[name],
				sets.primitives,
			);
		expect(target, path).toHaveProperty("value");
	}
});
