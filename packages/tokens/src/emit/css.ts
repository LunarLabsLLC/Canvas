import { type SemanticColors, semantic } from "../color/semantic.js";
import type { DensityName } from "../scale/layout.js";
import { spring } from "../scale/motion.js";
import { springCurve } from "./spring.js";
import {
	colorToCss,
	type Dimension,
	paletteTokens,
	primitiveTokens,
	semanticTokens,
	type Token,
	type TokenGroup,
	walk,
} from "./tree.js";

const GENERIC_FAMILIES = new Set([
	"serif",
	"sans-serif",
	"monospace",
	"cursive",
	"fantasy",
	"system-ui",
	"ui-serif",
	"ui-sans-serif",
	"ui-monospace",
	"ui-rounded",
]);

export const rootSelector = ":where(:root)";

const length = ({ value, unit }: Dimension) => `${value}${unit}`;

export const cssVariable = (reference: string) =>
	`var(--cv-${reference.slice(1, -1).replaceAll(".", "-")})`;

export function fontStack(families: readonly string[]): string {
	return families
		.map((family) => {
			if (!/^[\w .'-]+$/.test(family))
				throw new Error(`Unsupported font family name "${family}"`);
			return GENERIC_FAMILIES.has(family) ? family : `"${family}"`;
		})
		.join(", ");
}

function declarationsFor(name: string, token: Token): string[] {
	const declare = (value: string | number, suffix = "") =>
		`--cv-${name}${suffix}: ${value};`;
	switch (token.$type) {
		case "color":
			return [
				declare(
					typeof token.$value === "string"
						? cssVariable(token.$value)
						: colorToCss(token.$value),
				),
			];
		case "dimension":
			return [declare(length(token.$value))];
		case "duration":
			return [declare(`${token.$value.value}ms`)];
		case "cubicBezier":
			return [declare(`cubic-bezier(${token.$value.join(", ")})`)];
		case "fontFamily":
			return [declare(fontStack(token.$value))];
		case "fontWeight":
		case "number":
			return [declare(token.$value)];
		case "shadow":
			return [
				declare(
					token.$value
						.map(
							({ offsetX, offsetY, blur, spread, color }) =>
								`${[offsetX, offsetY, blur, spread].map(length).join(" ")} ${colorToCss(color)}`,
						)
						.join(", "),
				),
			];
		case "typography": {
			const style = token.$value;
			return [
				declare(length(style.fontSize)),
				declare(style.lineHeight, "-line-height"),
				declare(length(style.letterSpacing), "-letter-spacing"),
				declare(cssVariable(style.fontWeight), "-font-weight"),
				declare(cssVariable(style.fontFamily), "-font-family"),
			];
		}
	}
}

export const cssDeclarations = (group: TokenGroup): string[] =>
	[...walk(group)].flatMap(([path, token]) =>
		declarationsFor(path.join("-"), token),
	);

export const cssRule = (selector: string, declarations: string[]) =>
	`${selector} {\n${declarations.map((line) => `\t${line}\n`).join("")}}\n`;

export const semanticDeclarations = (colors: SemanticColors) =>
	cssDeclarations({ color: semanticTokens(colors) });

export const paletteDeclarations = (
	ramps: Parameters<typeof paletteTokens>[0],
) => cssDeclarations({ color: paletteTokens(ramps) });

export const densityDeclarations = (name: DensityName) =>
	cssDeclarations({ density: primitiveTokens.density[name] });

export function primitivesCss(): string {
	const { spring: _spring, density: levels, ...scales } = primitiveTokens;
	const springs = Object.entries(spring).flatMap(([name, parameters]) => {
		const { duration, easing } = springCurve(parameters);
		return [
			`--cv-spring-${name}: ${easing};`,
			`--cv-spring-${name}-duration: ${duration}ms;`,
		];
	});
	const densities = (Object.keys(levels) as DensityName[]).map((name) =>
		cssRule(
			`${name === "compact" ? `${rootSelector}, ` : ""}[data-density="${name}"]`,
			densityDeclarations(name),
		),
	);
	const touchDensity = `@media (pointer: coarse) {\n${cssRule(rootSelector, densityDeclarations("comfortable"))}}\n`;
	return [
		cssRule(rootSelector, [...cssDeclarations(scales), ...springs]),
		...densities,
		touchDensity,
	].join("\n");
}

export const tokensCss = () =>
	`${primitivesCss()}\n${cssRule(rootSelector, semanticDeclarations(semantic))}`;
