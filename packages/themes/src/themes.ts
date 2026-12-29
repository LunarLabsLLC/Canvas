import {
	type DensityName,
	type FontName,
	fitSrgb,
	formatOklch,
	lightRecipe,
	type Palette,
	palette,
	parseOklch,
	reference,
	type Scheme,
	type SemanticColors,
	type SemanticRecipe,
	semanticColors,
} from "@lunarlabs/canvas-tokens";

export type FontStacks = Partial<Record<FontName, readonly string[]>>;

export interface Theme {
	name: string;
	base: ThemeName;
	scheme: Scheme;
	palette: Palette;
	colors: SemanticColors;
	radiusScale?: number;
	density?: DensityName;
	fonts?: FontStacks;
}

const highContrast = { textRatio: 7, interfaceRatio: 4.5, borderRatio: 3 };

export function recipesFor(ramps: Palette) {
	const ink = parseOklch(ramps.neutral[950].oklch);
	const graphite = (lightnessScale: number) =>
		formatOklch(fitSrgb({ ...ink, l: ink.l * lightnessScale }));

	const dark: SemanticRecipe = {
		scheme: "dark",
		background: reference("neutral", 950),
		surface: reference("neutral", 900),
		surfaceElevated: graphite(1.24),
		textRatio: 4.5,
		interfaceRatio: 3,
		borderRatio: 1,
	};
	const oled: SemanticRecipe = {
		...dark,
		background: graphite(0.5),
		surface: graphite(0.66),
		surfaceElevated: graphite(0.82),
	};
	return {
		light: lightRecipe,
		dark,
		oled,
		"oled-true-black": { ...oled, background: "oklch(0 0 0)" },
		"high-contrast-light": { ...lightRecipe, ...highContrast },
		"high-contrast-dark": { ...oled, ...highContrast },
	} satisfies Record<string, SemanticRecipe>;
}

export type ThemeName = keyof ReturnType<typeof recipesFor>;

const recipes = recipesFor(palette);

export const themeNames = Object.keys(recipes) as ThemeName[];

export const themes = Object.fromEntries(
	themeNames.map((name): [ThemeName, Theme] => [
		name,
		{
			name,
			base: name,
			scheme: recipes[name].scheme,
			palette,
			colors: semanticColors(palette, recipes[name]),
		},
	]),
) as Record<ThemeName, Theme>;
