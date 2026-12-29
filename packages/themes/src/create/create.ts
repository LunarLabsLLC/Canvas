import { formatOklch, palette, semanticColors } from "@lunarlabs/canvas-tokens";
import {
	recipesFor,
	type Theme,
	type ThemeName,
	themeNames,
} from "../themes.js";
import { accentRamp, neutralRamp, parseColor } from "./ramp.js";
import {
	type ColorOverrides,
	parseThemeSettings,
	type ThemeSettings,
} from "./settings.js";

export interface ThemeOptions
	extends Omit<ThemeSettings, "variants" | "colors"> {
	base?: ThemeName;
	colors?: ColorOverrides;
}

export function createTheme({
	base = "light",
	colors,
	...options
}: ThemeOptions): Theme {
	if (!themeNames.includes(base)) throw new Error(`Unknown theme "${base}"`);
	const settings = parseThemeSettings({
		...options,
		colors: colors && { [base]: colors },
	});
	const { name, accent, neutral, radiusScale, density, fonts } = settings;
	const custom = accent === undefined ? undefined : accentRamp(accent);
	const ramps = {
		...palette,
		...(custom && { primary: custom.ramp }),
		...(neutral && { neutral: neutralRamp(neutral) }),
	};
	const recipe = recipesFor(ramps)[base];
	return {
		name,
		base,
		scheme: recipe.scheme,
		palette: ramps,
		colors: {
			...semanticColors(ramps, { ...recipe, primaryStep: custom?.anchor }),
			...Object.fromEntries(
				Object.entries(settings.colors?.[base] ?? {}).map(([role, value]) => [
					role,
					formatOklch(parseColor(value)),
				]),
			),
		},
		radiusScale,
		density,
		fonts,
	};
}

export type ThemeFamily = [light: Theme, dark: Theme, ...variants: Theme[]];

export function createThemes({
	variants = [],
	colors,
	...options
}: ThemeSettings): ThemeFamily {
	const included = new Set<ThemeName>(["light", "dark", ...variants]);
	return themeNames
		.filter((base) => included.has(base))
		.map((base) =>
			createTheme({ ...options, name: base, base, colors: colors?.[base] }),
		) as Theme[] as ThemeFamily;
}
