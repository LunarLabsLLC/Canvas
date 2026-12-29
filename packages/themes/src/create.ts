import {
	density as densities,
	fontStack,
	palette,
	semanticColors,
} from "@lunarlabs/canvas-tokens";
import { accentRamp } from "./ramp.js";
import { recipes, type Theme, type ThemeName } from "./themes.js";

export interface ThemeOptions
	extends Pick<Theme, "name" | "radiusScale" | "density" | "fonts"> {
	base?: ThemeName;
	accent?: string;
}

export function createTheme({
	name,
	base = "light",
	accent,
	radiusScale,
	density,
	fonts,
}: ThemeOptions): Theme {
	if (!/^[a-z][a-z0-9-]*$/.test(name))
		throw new Error(`Theme name "${name}" must be lowercase kebab-case`);
	if (!Object.hasOwn(recipes, base)) throw new Error(`Unknown theme "${base}"`);
	if (radiusScale !== undefined && !(radiusScale >= 0 && radiusScale <= 4))
		throw new Error("radiusScale must be between 0 and 4");
	if (density !== undefined && !Object.hasOwn(densities, density))
		throw new Error(`Unknown density "${density}"`);
	for (const stack of Object.values(fonts ?? {})) fontStack(stack);

	const recipe = recipes[base];
	const custom = accent === undefined ? undefined : accentRamp(accent);
	const ramps = custom ? { ...palette, primary: custom.ramp } : palette;
	return {
		name,
		scheme: recipe.scheme,
		palette: ramps,
		colors: semanticColors(ramps, { ...recipe, primaryStep: custom?.anchor }),
		radiusScale,
		density,
		fonts,
	};
}
