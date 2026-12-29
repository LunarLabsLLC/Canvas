import { describe, expect, test } from "bun:test";
import {
	contrastRatio,
	resolveColor,
	type SemanticColorName,
	semantic,
	toRgb,
} from "@lunarlabs/canvas-tokens";
import { checkContrast } from "../../src/contrast/check";
import { fixContrast } from "../../src/contrast/fix";
import { exempt } from "../../src/contrast/pairs";
import { createTheme, createThemes } from "../../src/create/create";
import { presets } from "../../src/presets";
import { type Theme, themeNames, themes } from "../../src/themes";

const failures = (theme: Theme) =>
	checkContrast(theme)
		.filter(({ passes }) => !passes)
		.map(
			({ foreground, background, page, ratio, required }) =>
				`${foreground} on ${background} over ${page}: ${ratio.toFixed(2)} < ${required}`,
		);

const builtIn = Object.values(themes).map(
	(theme) => [theme.name, theme] as const,
);

test("every semantic colour is either measured or exempt", () => {
	const measured = checkContrast(themes.light).flatMap(
		({ foreground, background }) => [foreground, background],
	);
	expect([...new Set<string>([...measured, ...exempt])].sort()).toEqual(
		Object.keys(semantic).sort(),
	);
});

test("measures against WCAG 2.2 thresholds", () => {
	const grey = (color: string) =>
		checkContrast(
			createTheme({ name: "grey", colors: { "text-tertiary": color } }),
		).find(
			({ foreground, background }) =>
				foreground === "text-tertiary" && background === "background",
		);
	expect(grey("#767676")).toMatchObject({ required: 4.5, passes: true });
	expect(grey("#767676")?.ratio).toBeCloseTo(4.54, 2);
	expect(grey("#777777")).toMatchObject({
		passes: false,
		passesLargeText: true,
	});
	expect(grey("#777777")?.ratio).toBeCloseTo(4.48, 2);
	expect(grey("#aaaaaa")).toMatchObject({ passesLargeText: false });
	const required = (theme: Theme) =>
		new Set(
			checkContrast(theme).map((pair) => `${pair.kind} ${pair.required}`),
		);
	expect(required(themes.dark)).toEqual(
		new Set(["text 4.5", "interface 3", "border 1"]),
	);
	expect(required(themes["high-contrast-dark"])).toEqual(
		new Set(["text 7", "interface 4.5", "border 3"]),
	);
});

describe("built-in themes", () => {
	test.each(builtIn)("%s meets its contrast level", (_, theme) => {
		expect(failures(theme)).toEqual([]);
	});

	test.each(builtIn)(
		"%s primary action stands out from the page",
		(_, { colors, palette }) => {
			const rgb = (name: SemanticColorName) =>
				toRgb(resolveColor(colors[name], palette));
			expect(
				contrastRatio(rgb("action-primary"), rgb("background")),
			).toBeGreaterThanOrEqual(3);
		},
	);
});

describe("generated themes", () => {
	const accents = [
		"#ffd400",
		"#001a4d",
		"#3b82f6",
		"#ff0055",
		"#808080",
		"#ffffff",
		"#000000",
		"oklch(0.7 0.3 150)",
	];
	test.each(accents)("%s stays readable in every variant", (accent) => {
		for (const base of themeNames)
			expect(
				failures(createTheme({ name: "custom", base, accent })),
				base,
			).toEqual([]);
	});

	test("every neutral tint stays readable in every variant", () => {
		for (let hue = 0; hue < 360; hue += 30)
			for (const strength of [0, 1, 2, 4])
				for (const theme of createThemes({
					name: "tinted",
					accent: "#ffd400",
					neutral: { hue, strength },
					variants: themeNames,
				}))
					expect(
						failures(theme),
						`${theme.name} at ${hue} and ${strength}`,
					).toEqual([]);
	});

	test.each(presets.map((preset) => [preset.name, preset] as const))(
		"the %s preset is readable in every variant",
		(_, preset) => {
			for (const theme of createThemes({ ...preset, variants: themeNames }))
				expect(failures(theme), theme.name).toEqual([]);
		},
	);
});

describe("fixing contrast", () => {
	const roles = Object.keys(semantic).filter(
		(role) => !exempt.includes(role as SemanticColorName),
	) as SemanticColorName[];

	const fixed = (theme: Theme) =>
		createTheme({
			name: theme.name,
			base: theme.base,
			colors: { ...fixContrast(theme) },
		});

	test("leaves a readable theme alone", () => {
		for (const theme of Object.values(themes))
			expect(fixContrast(theme)).toEqual({});
	});

	test("changes lightness and keeps the hue", () => {
		const theme = createTheme({
			name: "pale",
			colors: { "text-accent": "oklch(0.8 0.1 250)" },
		});
		expect(failures(theme).length).toBeGreaterThan(0);
		const change = fixContrast(theme);
		expect(Object.keys(change)).toEqual(["text-accent"]);
		const { l, h } = resolveColor(change["text-accent"] ?? "");
		expect(h).toBe(250);
		expect(l).toBeLessThan(0.6);
		expect(l).toBeGreaterThan(0.4);
		expect(failures(fixed(theme))).toEqual([]);
	});

	test("moves grounds when no text colour can pass on all of them", () => {
		const colors = { background: "#000000", surface: "#ffffff" };
		const theme = createTheme({
			name: "split",
			base: "high-contrast-light",
			colors,
		});
		expect(failures(theme).length).toBeGreaterThan(0);
		const repaired = createTheme({
			name: "split",
			base: "high-contrast-light",
			colors: { ...colors, ...fixContrast(theme) },
		});
		expect(failures(repaired)).toEqual([]);
	});

	test("repairs arbitrary role colours in every variant", () => {
		let seed = 7;
		const random = () => {
			seed = (seed * 48271) % 2147483647;
			return seed / 2147483647;
		};
		for (let round = 0; round < 120; round++) {
			const base = themeNames[round % themeNames.length];
			const colors = Object.fromEntries(
				roles
					.filter(() => random() < 0.25)
					.map((role) => [
						role,
						`oklch(${random().toFixed(3)} ${(random() * 0.3).toFixed(3)} ${Math.round(random() * 360)})`,
					]),
			);
			const theme = createTheme({ name: "random", base, colors });
			const repaired = createTheme({
				name: "random",
				base,
				colors: { ...colors, ...fixContrast(theme) },
			});
			expect(failures(repaired), JSON.stringify({ base, colors })).toEqual([]);
		}
	}, 60_000);
});
