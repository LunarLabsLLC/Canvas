import { afterAll, describe, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	formatOklch,
	parseOklch,
	resolveColor,
	semantic,
	toHex,
} from "@lunarlabs/canvas-tokens";
import postcss from "postcss";
import { compile } from "tailwindcss";
import tailwind3 from "tailwindcss-v3";
import { createThemes } from "../../src/create/create";
import type { ThemeSettings } from "../../src/create/settings";
import {
	type ExportFormat,
	exportFormats,
	exportTheme,
} from "../../src/export/export";
import { importTheme } from "../../src/export/json";
import { presets } from "../../src/presets";
import type { Theme } from "../../src/themes";
import { readRules, resolveVariable } from "./read-css";

const studio: ThemeSettings = {
	name: "studio",
	accent: "#c8431b",
	neutral: { hue: 52, strength: 1.5 },
	radiusScale: 1.5,
	density: "spacious",
	fonts: { body: ["IBM Plex Sans", "sans-serif"] },
	variants: ["oled", "high-contrast-light"],
	colors: { dark: { "text-tertiary": "#b0a8a4", hover: "oklch(1 0 0 / 0.1)" } },
};
const settings = [studio, ...presets];
const roles = Object.keys(semantic);
const resolved = ({ colors, palette }: Theme) =>
	Object.fromEntries(
		Object.entries(colors).map(([role, value]) => [
			role,
			formatOklch(resolveColor(value, palette)),
		]),
	);

const work = await mkdtemp(join(tmpdir(), "canvas-themes-"));
afterAll(() => rm(work, { recursive: true }));

async function load(input: ThemeSettings, format: ExportFormat) {
	const { filename, content } = exportTheme(input, format);
	const path = join(work, filename);
	await Bun.write(path, content);
	return import(path);
}

const selectors: Record<string, string> = {
	light: ':where(:root), [data-theme="light"]',
	dark: '[data-theme="dark"]',
};

describe.each(settings.map((input) => [input.name, input] as const))(
	"%s export",
	(_, input) => {
		const themes = createThemes(input);

		test("CSS resolves every semantic colour from the file alone", () => {
			const rules = readRules(exportTheme(input, "css").content);
			const root = rules[":where(:root)"] ?? {};
			for (const theme of themes) {
				const scheme =
					rules[selectors[theme.name] ?? `[data-theme="${theme.name}"]`];
				const variables = { ...root, ...scheme };
				const colors = Object.fromEntries(
					roles.map((role) => [
						role,
						formatOklch(
							parseOklch(resolveVariable(variables, `--cv-color-${role}`)),
						),
					]),
				);
				expect(colors, theme.name).toEqual(resolved(theme));
				expect(scheme?.["color-scheme"]).toBe(theme.scheme);
			}
			expect(
				rules["@(prefers-color-scheme: dark) :where(:root:not([data-theme]))"],
			).toEqual(rules['[data-theme="dark"]'] ?? {});
		});

		test("design tokens import back to the same settings", () => {
			const { content } = exportTheme(input, "design-tokens");
			const imported = importTheme(content);
			expect(imported).toEqual({ settings: input, changedTokens: [] });
			expect(exportTheme(imported.settings, "design-tokens").content).toBe(
				content,
			);
		});

		test("Tokens Studio references resolve to the theme colours", () => {
			const { $metadata, $themes, primitives, ...schemes } = JSON.parse(
				exportTheme(input, "tokens-studio").content,
			);
			expect($metadata.tokenSetOrder).toEqual([
				"primitives",
				...themes.map(({ name }) => name),
			]);
			expect($themes).toHaveLength(themes.length);
			for (const { name, colors, palette } of themes)
				for (const [role, value] of Object.entries(colors)) {
					const token = schemes[name].color[role].value;
					const [, ramp = "", step = ""] =
						/^\{color\.(\w+)\.(\d+)\}$/.exec(token) ?? [];
					const hex = ramp ? primitives.color[ramp][step].value : token;
					expect(hex, `${name} ${role}`).toBe(
						toHex(resolveColor(value, palette)),
					);
				}
		});

		test("the TypeScript object holds the resolved theme", async () => {
			const { theme } = await load(input, "typescript");
			expect(theme.name).toBe(input.name);
			for (const source of themes)
				expect(theme.schemes[source.name]).toEqual({
					scheme: source.scheme,
					colors: resolved(source),
				});
			expect(theme.radius.md).toBe(8 * (input.radiusScale ?? 1));
			expect(theme.radius.full).toBe(9999);
			expect(theme.fonts.body).toEqual(
				input.fonts?.body ?? ["Inter", "system-ui", "sans-serif"],
			);
		});

		test("Tailwind v4 and v3 carry the same variables as the CSS", async () => {
			const css = readRules(exportTheme(input, "css").content);
			const { "@theme inline": _, ...v4 } = readRules(
				exportTheme(input, "tailwind").content,
			);
			expect(v4).toEqual(css);
			const preset = (await load(input, "tailwind-preset")).default;
			const { css: base } = await postcss([
				tailwind3({
					presets: [preset],
					content: [{ raw: "" }],
					corePlugins: { preflight: false },
				}),
			]).process("@tailwind base;", { from: undefined });
			expect(readRules(base)).toMatchObject(css);
		});
	},
);

const classes = [
	"bg-action-primary",
	"text-text-secondary/50",
	"border-primary-600",
	"rounded-md",
	"font-heading",
];
const utilities = [
	"var(--cv-color-action-primary)",
	"var(--cv-color-text-secondary)",
	"var(--cv-color-primary-600)",
	"var(--cv-radius-md)",
	"var(--cv-font-heading)",
	"color-mix(",
];

test("Tailwind v4 compiles utilities from the exported theme", async () => {
	const { content } = exportTheme(studio, "tailwind");
	const { build } = await compile(`${content}@tailwind utilities;`);
	const css = build(classes);
	for (const value of utilities) expect(css).toContain(value);
});

test("Tailwind v3 compiles utilities from the exported preset", async () => {
	const preset = (await load(studio, "tailwind-preset")).default;
	const { css } = await postcss([
		tailwind3({
			presets: [preset],
			content: [{ raw: classes.join(" ") }],
			corePlugins: { preflight: false },
		}),
	]).process("@tailwind utilities;", { from: undefined });
	for (const value of utilities) expect(css).toContain(value);
});

test("every format is named after the theme", () => {
	expect(
		exportFormats.map((format) => exportTheme(studio, format).filename),
	).toEqual([
		"studio.css",
		"studio.tokens.json",
		"studio.tokens-studio.json",
		"studio.tailwind.css",
		"studio.tailwind-preset.js",
		"studio.ts",
	]);
	expect(() => exportTheme(studio, "toString" as ExportFormat)).toThrow();
});

test("an edited token is reported on import", () => {
	const file = JSON.parse(exportTheme(studio, "design-tokens").content);
	file.radius.md.$value.value = 99;
	delete file.theme.dark.color.border;
	expect(importTheme(JSON.stringify(file))).toEqual({
		settings: studio,
		changedTokens: ["radius.md", "theme.dark.color.border"],
	});
});

const withSettings = (value: unknown) =>
	JSON.stringify({
		$extensions: { "io.github.lunarlabsllc.canvas": { settings: value } },
	});

test.each([
	["{", "not valid JSON"],
	["null", "no Canvas theme settings"],
	['{"color":{}}', "no Canvas theme settings"],
	[withSettings({}), "theme.name is missing"],
	[withSettings({ name: "ok", accent: "red" }), "theme.accent must be a hex"],
	[withSettings({ name: "ok", extra: 1 }), 'unknown field "extra"'],
	[
		withSettings({ name: "ok", neutral: { hue: 400, strength: 1 } }),
		"0 to 360",
	],
	[
		withSettings({ name: "ok", colors: { light: { nope: "#fff" } } }),
		'theme.colors.light has an unknown field "nope"',
	],
	[
		withSettings({ name: "ok", fonts: { body: ["x</style>"] } }),
		"Unsupported font family",
	],
	[withSettings({ name: "ok", variants: ["neon"] }), "variants[0] must be one"],
	[
		`{"$extensions":{"io.github.lunarlabsllc.canvas":{"settings":{"name":"ok","__proto__":{"accent":"#fff"}}}}}`,
		'unknown field "__proto__"',
	],
])("rejects %s with a reason", (source, reason) => {
	expect(() => importTheme(source)).toThrow(reason);
});
