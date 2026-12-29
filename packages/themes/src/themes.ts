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

export interface Theme {
	name: string;
	scheme: Scheme;
	palette: Palette;
	colors: SemanticColors;
	radiusScale?: number;
	density?: DensityName;
	fonts?: Partial<Record<FontName, readonly string[]>>;
}

const graphite = (lightnessScale: number) => {
	const base = parseOklch(palette.neutral[950].oklch);
	return formatOklch(fitSrgb({ ...base, l: base.l * lightnessScale }));
};

const darkRecipe: SemanticRecipe = {
	scheme: "dark",
	background: reference("neutral", 950),
	surface: reference("neutral", 900),
	surfaceElevated: graphite(1.24),
	textRatio: 4.5,
	interfaceRatio: 3,
	borderRatio: 1,
};

const oledRecipe: SemanticRecipe = {
	...darkRecipe,
	background: graphite(0.5),
	surface: graphite(0.66),
	surfaceElevated: graphite(0.82),
};

const highContrast = { textRatio: 7, interfaceRatio: 4.5, borderRatio: 3 };

export const recipes = {
	light: lightRecipe,
	dark: darkRecipe,
	oled: oledRecipe,
	"oled-true-black": { ...oledRecipe, background: "oklch(0 0 0)" },
	"high-contrast-light": { ...lightRecipe, ...highContrast },
	"high-contrast-dark": { ...oledRecipe, ...highContrast },
} satisfies Record<string, SemanticRecipe>;

export type ThemeName = keyof typeof recipes;

const builtIn = (name: ThemeName): Theme => ({
	name,
	scheme: recipes[name].scheme,
	palette,
	colors: semanticColors(palette, recipes[name]),
});

export const themes: Record<ThemeName, Theme> = {
	light: builtIn("light"),
	dark: builtIn("dark"),
	oled: builtIn("oled"),
	"oled-true-black": builtIn("oled-true-black"),
	"high-contrast-light": builtIn("high-contrast-light"),
	"high-contrast-dark": builtIn("high-contrast-dark"),
};
