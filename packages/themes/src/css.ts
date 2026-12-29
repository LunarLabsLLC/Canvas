import {
	cssRule,
	densityDeclarations,
	fontStack,
	palette,
	paletteDeclarations,
	radius,
	rootSelector,
	semanticDeclarations,
} from "@lunarlabs/canvas-tokens";
import { type Theme, themes } from "./themes.js";

const selectorFor = (name: string) => `[data-theme="${name}"]`;

function themeDeclarations(theme: Theme): string[] {
	const { radiusScale, density, fonts } = theme;
	return [
		`color-scheme: ${theme.scheme};`,
		...(theme.palette.primary === palette.primary
			? []
			: paletteDeclarations({ primary: theme.palette.primary })),
		...semanticDeclarations(theme.colors),
		...(radiusScale === undefined
			? []
			: Object.entries(radius)
					.filter(([name]) => name !== "none" && name !== "full")
					.map(
						([name, value]) => `--cv-radius-${name}: ${value * radiusScale}px;`,
					)),
		...(density ? densityDeclarations(density) : []),
		...Object.entries(fonts ?? {}).map(
			([name, families]) => `--cv-font-${name}: ${fontStack(families)};`,
		),
	];
}

export const themeCss = (theme: Theme, selector = selectorFor(theme.name)) =>
	cssRule(selector, themeDeclarations(theme));

export const systemCss = () =>
	[
		themeCss(themes.light, `${rootSelector}, ${selectorFor("light")}`),
		`@media (prefers-color-scheme: dark) {\n${themeCss(themes.dark, ":where(:root:not([data-theme]))")}}\n`,
		themeCss(themes.dark),
	].join("\n");

export function themesCss(): string {
	const { light: _light, dark: _dark, ...optional } = themes;
	return [
		systemCss(),
		...Object.values(optional).map((theme) => themeCss(theme)),
	].join("\n");
}
