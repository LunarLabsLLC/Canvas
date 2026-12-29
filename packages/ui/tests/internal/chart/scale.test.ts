import { expect, test } from "bun:test";
import {
	areaPath,
	labelStep,
	linePath,
	runsOf,
	scaleFor,
} from "../../../src/internal/chart/scale";

test.each([
	{ values: [0, 100], ticks: [0, 25, 50, 75, 100] },
	{ values: [52, 171], ticks: [50, 100, 150, 200] },
	{ values: [0, 7], ticks: [0, 2, 4, 6, 8] },
	{ values: [-6200, 14800], ticks: [-10000, 0, 10000, 20000] },
	{ values: [0.1, 0.3], ticks: [0.1, 0.15, 0.2, 0.25, 0.3] },
	{ values: [5], ticks: [0, 2, 4, 6] },
	{ values: [-5], ticks: [-6, -4, -2, 0] },
	{ values: [0, 0], ticks: [0, 0.5, 1] },
])("$values gets round ticks that contain it", ({ values, ticks }) => {
	const scale = scaleFor(values);
	expect(scale.ticks).toEqual([...ticks]);
	expect(scale.place(ticks[0] as number)).toBe(0);
	expect(scale.place(ticks.at(-1) as number)).toBe(100);
	for (const value of values) {
		expect(scale.place(value)).toBeGreaterThanOrEqual(0);
		expect(scale.place(value)).toBeLessThanOrEqual(100);
	}
});

test("no values still give a usable scale", () => {
	expect(scaleFor([]).ticks.length).toBeGreaterThan(1);
});

test("labels thin out and still reach the last one when they can", () => {
	expect(labelStep(7)).toBe(1);
	expect(labelStep(13)).toBe(2);
	expect(labelStep(25)).toBe(4);
	expect(labelStep(1)).toBe(1);
	for (const count of [8, 24, 60, 365])
		expect(Math.ceil(count / labelStep(count))).toBeLessThanOrEqual(7);
});

test("gaps split a line, and a lone value still leaves a mark", () => {
	const runs = runsOf([
		{ x: 0, y: 10 },
		{ x: 25, y: 20 },
		undefined,
		{ x: 75, y: 40 },
	]);
	expect(runs.map(({ length }) => length)).toEqual([2, 1]);
	expect(linePath(runs)).toBe("M0 90L25 80M75 60h0");
	expect(areaPath(runs, 0)).toBe("M0 100L0 90L25 80L25 100Z");
});
