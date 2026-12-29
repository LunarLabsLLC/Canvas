import { expect, test } from "bun:test";
import { resolveColor, toHex } from "@lunarlabs/canvas-tokens";
import { createTheme } from "../../src/create/create";
import { systemCss, themeCss, themesCss } from "../../src/export/css";
import { themes } from "../../src/themes";

const hex = (value: string) => toHex(resolveColor(value));

test("only the opt-in theme uses true black", () => {
	for (const { name, colors } of Object.values(themes)) {
		const grounds = [
			colors.background,
			colors.surface,
			colors["surface-elevated"],
		].map(hex);
		expect(grounds.includes("#000000"), name).toBe(name === "oled-true-black");
	}
});

test("system appearance yields to an explicit theme", () => {
	const css = systemCss();
	expect(css).toContain(':where(:root), [data-theme="light"] {');
	expect(css).toMatch(
		/@media \(prefers-color-scheme: dark\) \{\s*:where\(:root:not\(\[data-theme\]\)\) \{\s*color-scheme: dark;/,
	);
	expect(css.lastIndexOf('[data-theme="dark"]')).toBeGreaterThan(
		css.indexOf("@media"),
	);
});

test("the full stylesheet carries every theme", () => {
	const css = themesCss();
	for (const name of Object.keys(themes))
		expect(css).toContain(`[data-theme="${name}"]`);
});

test("a readable accent is used exactly as given", () => {
	const theme = createTheme({ name: "lemon", accent: "#ffd400" });
	const action = resolveColor(theme.colors["action-primary"], theme.palette);
	expect(toHex(action)).toBe("#ffd400");
	expect(theme.colors["on-action-primary"]).toBe("{color.neutral.950}");
});

test("custom settings reach the stylesheet", () => {
	const css = themeCss(
		createTheme({
			name: "studio",
			base: "dark",
			accent: "#ff0055",
			radiusScale: 0.5,
			density: "compact",
			fonts: { body: ["IBM Plex Sans", "sans-serif"] },
		}),
	);
	expect(css).toStartWith('[data-theme="studio"] {\n\tcolor-scheme: dark;');
	expect(css).toContain("--cv-color-primary-500: ");
	expect(css).toContain("--cv-radius-md: 4px;");
	expect(css).not.toContain("--cv-radius-full");
	expect(css).toContain("--cv-density-control-md: 1.75rem;");
	expect(css).toContain('--cv-font-body: "IBM Plex Sans", sans-serif;');
	expect(css).not.toMatch(/undefined|NaN/);
});

test("defaults add no overrides", () => {
	const css = themeCss(createTheme({ name: "plain" }));
	expect(css).not.toMatch(/^\t--cv-(radius|density|font|color-primary)-/m);
});

test.each([
	{ name: 'x"] {} body' },
	{ name: "ok", accent: "blue" },
	{ name: "ok", accent: "oklch(0.5 0.1 20 / 0.5)" },
	{ name: "ok", radiusScale: Number.NaN },
	{ name: "ok", radiusScale: -1 },
	{ name: "ok", fonts: { body: ["a; }"] } },
	{ name: "ok", density: "dense" as never },
	{ name: "ok", base: "toString" as never },
])("rejects invalid options %j", (options) => {
	expect(() => createTheme(options)).toThrow();
});
