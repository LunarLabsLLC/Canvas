import { expect, test } from "bun:test";
import {
	contrastRatio,
	parseHex,
	parseOklch,
	toRgb,
} from "../../src/color/math";
import { palette, steps } from "../../src/color/palette";
import {
	lightRecipe,
	resolveColor,
	semantic,
	semanticColors,
} from "../../src/color/semantic";

test("every brand swatch states the same colour in both formats", () => {
	for (const [name, ramp] of Object.entries(palette)) {
		expect(Object.keys(ramp).map(Number)).toEqual([...steps]);
		for (const [step, { oklch, hex }] of Object.entries(ramp)) {
			const drift = toRgb(parseOklch(oklch)).map((value, channel) =>
				Math.abs(value - (toRgb(parseHex(hex))[channel] ?? 0)),
			);
			expect(Math.max(...drift), `${name}.${step}`).toBeLessThan(0.025);
		}
	}
});

test("every semantic colour resolves", () => {
	for (const value of Object.values(semantic))
		expect(() => resolveColor(value)).not.toThrow();
	expect(() => resolveColor("{color.primary.42}")).toThrow("Unknown");
});

test("moves to a darker step when the preferred one is too light to read", () => {
	const faded = {
		...palette,
		primary: { ...palette.primary, 600: palette.primary[300] },
	};
	expect(semanticColors(faded, lightRecipe)["text-accent"]).toBe(
		"{color.primary.700}",
	);
});

test("refuses a ramp that cannot reach the required contrast", () => {
	const pale = Object.fromEntries(
		steps.map((step) => [step, palette.info[50]]),
	) as typeof palette.info;
	expect(() => semanticColors({ ...palette, info: pale }, lightRecipe)).toThrow(
		"No info step",
	);
});

test("filled actions keep a readable label through hover and press", () => {
	for (const action of ["primary", "danger"] as const) {
		const label = toRgb(resolveColor(semantic[`on-action-${action}`]));
		for (const state of ["", "-hover", "-active"] as const) {
			const fill = toRgb(resolveColor(semantic[`action-${action}${state}`]));
			expect(contrastRatio(label, fill)).toBeGreaterThanOrEqual(4.5);
		}
	}
});
