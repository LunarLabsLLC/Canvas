import { expect, test } from "bun:test";
import { fontStack, tokensCss } from "../../src/emit/css";
import { springCurve } from "../../src/emit/spring";
import { spring } from "../../src/scale/motion";

const css = tokensCss();

test("every referenced variable is declared", () => {
	const declared = new Set(
		[...css.matchAll(/^\t(--cv-[\w-]+):/gm)].map(([, name]) => name),
	);
	const used = [...css.matchAll(/var\((--cv-[\w-]+)\)/g)].map(
		([, name]) => name,
	);
	expect(used.length).toBeGreaterThan(0);
	expect(used.filter((name) => !declared.has(name))).toEqual([]);
});

test("root defaults never outrank a theme or density attribute", () => {
	expect(css).not.toMatch(/(?<!:where\():root/);
});

test("controls are compact by default and comfortable under a finger", () => {
	const [pointer = "", touch = ""] = css.split("@media (pointer: coarse)");
	expect(pointer).toMatch(
		/:where\(:root\), \[data-density="compact"\] \{\n\t--cv-density-control-sm: 1\.5rem;/,
	);
	expect(touch).toMatch(/:where\(:root\) \{\n\t--cv-density-control-sm: 2rem;/);
});

test("spacing follows the 4px base", () => {
	expect(css).toContain("--cv-space-1: 0.25rem;");
	expect(css).toContain("--cv-space-16: 4rem;");
});

test("springs start at rest and settle on their target", () => {
	for (const parameters of Object.values(spring)) {
		const { easing, duration } = springCurve(parameters);
		const points = easing.slice("linear(".length, -1).split(", ").map(Number);
		expect(points[0]).toBe(0);
		expect(points.at(-1)).toBe(1);
		expect(points.at(-2)).toBeCloseTo(1, 1);
		expect(duration).toBeGreaterThan(100);
	}
});

test("font names cannot break out of the declaration", () => {
	expect(fontStack(["IBM Plex Mono", "monospace"])).toBe(
		'"IBM Plex Mono", monospace',
	);
	expect(() => fontStack(['x"; } body { display: none'])).toThrow();
});
