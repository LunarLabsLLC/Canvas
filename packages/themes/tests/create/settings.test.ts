import { expect, test } from "bun:test";
import { palette, parseOklch, steps } from "@lunarlabs/canvas-tokens";
import { createTheme, createThemes } from "../../src/create/create";
import { parseThemeSettings } from "../../src/create/settings";
import { themeCss } from "../../src/export/css";
import { themeNames } from "../../src/themes";

test("a neutral tint changes hue and chroma but not lightness", () => {
	const { palette: tinted } = createTheme({
		name: "warm",
		neutral: { hue: 60, strength: 2 },
	});
	for (const step of steps) {
		const before = parseOklch(palette.neutral[step].oklch);
		const after = parseOklch(tinted.neutral[step].oklch);
		expect(after.l).toBeCloseTo(before.l, 4);
		expect(after.h).toBe(60);
		expect(after.c).toBeCloseTo(before.c * 2, 3);
	}
	const grey = createTheme({ name: "grey", neutral: { hue: 0, strength: 0 } });
	for (const { hex } of Object.values(grey.palette.neutral))
		expect(hex).toMatch(/^#(..)\1\1$/);
});

test("dark grounds follow the neutral tint", () => {
	const { colors } = createTheme({
		name: "warm",
		base: "oled",
		neutral: { hue: 60, strength: 1 },
	});
	for (const role of ["background", "surface", "surface-elevated"] as const)
		expect(parseOklch(colors[role]).h).toBe(60);
});

test("role colours replace the generated ones for one theme", () => {
	const [light, dark] = createThemes({
		name: "studio",
		colors: { dark: { "text-accent": "#ffcc00" } },
	});
	expect(light.colors["text-accent"]).toBe("{color.primary.600}");
	expect(dark.colors["text-accent"]).toStartWith("oklch(");
	expect(themeCss(dark)).toContain(
		`--cv-color-text-accent: ${dark.colors["text-accent"]};`,
	);
});

test("light and dark come first and extra variants once", () => {
	const names = (variants: Parameters<typeof createThemes>[0]["variants"]) =>
		createThemes({ name: "studio", variants }).map(({ name }) => name);
	expect(names(undefined)).toEqual(["light", "dark"]);
	expect(names(["high-contrast-dark", "dark", "oled"])).toEqual([
		"light",
		"dark",
		"oled",
		"high-contrast-dark",
	]);
	expect(names(themeNames)).toEqual([...themeNames]);
});

test.each([
	[null, "theme must be an object"],
	[[], "theme must be an object"],
	[{ name: "Ab" }, "lowercase kebab-case"],
	[{ name: "a".repeat(65) }, "at most 64 characters"],
	[{ name: "ok", neutral: { hue: 1 } }, "theme.neutral.strength is missing"],
	[{ name: "ok", radiusScale: "2" }, "number from 0 to 4"],
	[{ name: "ok", fonts: { body: [] } }, "list of 1 to 8 items"],
	[{ name: "ok", constructor: {} }, 'unknown field "constructor"'],
	[
		{ name: "ok", colors: { light: { background: "oklch(1 0 0 / 0.5)" } } },
		"theme.colors.light.background must be opaque",
	],
])("explains why %j is invalid", (value, reason) => {
	expect(() => parseThemeSettings(value)).toThrow(reason);
});
