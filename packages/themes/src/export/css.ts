import {
	cssRule,
	densityDeclarations,
	type FontName,
	font,
	fontStack,
	palette,
	paletteDeclarations,
	type RadiusName,
	type RampName,
	radius,
	rootSelector,
	semanticDeclarations,
} from "@lunarlabs/canvas-tokens";
import type { ThemeFamily } from "../create/create.js";
import { type Theme, type ThemeName, themes } from "../themes.js";

export interface CssRule {
	selector: string;
	media?: string;
	declarations: string[];
}

type ThemeSet = Partial<Record<ThemeName, Theme>> &
	Record<"light" | "dark", Theme>;

const selectorFor = (name: string) => `[data-theme="${name}"]`;

export const radiusFor = ({ radiusScale = 1 }: Theme) =>
	Object.fromEntries(
		Object.entries(radius).map(([name, value]) => [
			name,
			name === "full" ? value : value * radiusScale,
		]),
	) as Record<RadiusName, number>;

export const fontsFor = ({ fonts }: Theme) =>
	({ ...font, ...fonts }) as Record<FontName, readonly string[]>;

const radiusDeclarations = (theme: Theme) =>
	Object.entries(radiusFor(theme))
		.filter(([name]) => name !== "none" && name !== "full")
		.map(([name, value]) => `--cv-radius-${name}: ${value}px;`);

const fontDeclarations = (fonts: Theme["fonts"] = {}) =>
	Object.entries(fonts).map(
		([name, families]) => `--cv-font-${name}: ${fontStack(families)};`,
	);

function themeDeclarations(theme: Theme): string[] {
	const custom = Object.entries(theme.palette).filter(
		([name, ramp]) => ramp !== palette[name as RampName],
	);
	return [
		`color-scheme: ${theme.scheme};`,
		...paletteDeclarations(Object.fromEntries(custom)),
		...semanticDeclarations(theme.colors),
		...(theme.radiusScale === undefined ? [] : radiusDeclarations(theme)),
		...(theme.density ? densityDeclarations(theme.density) : []),
		...fontDeclarations(theme.fonts),
	];
}

const systemRules = ({ light, dark }: ThemeSet): CssRule[] => [
	{
		selector: `${rootSelector}, ${selectorFor("light")}`,
		declarations: themeDeclarations(light),
	},
	{
		media: "(prefers-color-scheme: dark)",
		selector: ":where(:root:not([data-theme]))",
		declarations: themeDeclarations(dark),
	},
	{ selector: selectorFor("dark"), declarations: themeDeclarations(dark) },
];

function themeRules(set: ThemeSet): CssRule[] {
	const { light: _light, dark: _dark, ...optional } = set;
	return [
		...systemRules(set),
		...Object.entries(optional).map(([name, theme]) => ({
			selector: selectorFor(name),
			declarations: themeDeclarations(theme),
		})),
	];
}

const printCss = (rules: CssRule[]) =>
	rules
		.map(({ selector, media, declarations }) => {
			const rule = cssRule(selector, declarations);
			return media ? `@media ${media} {\n${rule}}\n` : rule;
		})
		.join("\n");

export const themeCss = (theme: Theme, selector = selectorFor(theme.name)) =>
	cssRule(selector, themeDeclarations(theme));

export const systemCss = () => printCss(systemRules(themes));

export const themesCss = () => printCss(themeRules(themes));

export function customRules(custom: ThemeFamily): CssRule[] {
	const [shared] = custom;
	const schemes = Object.fromEntries(
		custom.map(({ name, base, scheme, colors }) => [
			base,
			{ name, base, scheme, colors, palette },
		]),
	) as ThemeSet;
	return [
		{
			selector: rootSelector,
			declarations: [
				...paletteDeclarations(shared.palette),
				...radiusDeclarations(shared),
				...(shared.density ? densityDeclarations(shared.density) : []),
				...fontDeclarations(fontsFor(shared)),
			],
		},
		...themeRules(schemes),
	];
}

export const customCss = (custom: ThemeFamily) => printCss(customRules(custom));
