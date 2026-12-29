import { expect, test } from "bun:test";
import {
	composite,
	contrastRatio,
	fitSrgb,
	formatOklch,
	parseHex,
	parseOklch,
	toHex,
	toRgb,
} from "../../src/color/math";

test("converts sRGB red to its published OKLCH coordinates", () => {
	const red = parseHex("#ff0000");
	expect(red.l).toBeCloseTo(0.628, 3);
	expect(red.c).toBeCloseTo(0.2577, 3);
	expect(red.h).toBeCloseTo(29.23, 1);
});

test.each(["#000000", "#ffffff", "#007b72", "#c6122f", "#0165d2", "#777777"])(
	"round-trips %s",
	(hex) => {
		expect(toHex(parseHex(hex))).toBe(hex);
	},
);

test("reads short hex, percentages, hue units, none and alpha", () => {
	expect(toHex(parseHex("#0af"))).toBe("#00aaff");
	expect(parseOklch("oklch(62.5% 0.1 20deg / 50%)")).toEqual({
		l: 0.625,
		c: 0.1,
		h: 20,
		alpha: 0.5,
	});
	expect(parseOklch("oklch(1 0 none)").h).toBe(0);
	expect(formatOklch(parseOklch("oklch(62.5% 0.1 380 / 0.5)"))).toBe(
		"oklch(0.625 0.1 20 / 0.5)",
	);
});

test.each(["red", "#12345", "oklch(1 0 0);}", "oklch(1.2.3 0 0)", ""])(
	"rejects %p",
	(input) => {
		expect(() => parseOklch(input)).toThrow();
		expect(() => parseHex(input)).toThrow();
	},
);

test("brings colours outside sRGB back into gamut without moving lightness", () => {
	const vivid = { l: 0.7, c: 0.4, h: 150, alpha: 1 };
	const fitted = fitSrgb(vivid);
	expect(fitted.c).toBeLessThan(vivid.c);
	expect(fitted.l).toBe(vivid.l);
	expect(parseHex(toHex(vivid)).l).toBeCloseTo(vivid.l, 2);
});

test("matches WCAG reference ratios", () => {
	const white = toRgb(parseHex("#ffffff"));
	expect(contrastRatio(white, toRgb(parseHex("#000000")))).toBeCloseTo(21, 5);
	expect(contrastRatio(toRgb(parseHex("#767676")), white)).toBeCloseTo(4.54, 2);
});

test("blends translucent colours over the ground", () => {
	const veil = { ...parseHex("#000000"), alpha: 0.5 };
	expect(composite(veil, [1, 1, 1])).toEqual([0.5, 0.5, 0.5]);
});
