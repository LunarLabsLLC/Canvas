import { cssRule } from "./css.js";
import {
	type Dimension,
	designTokens,
	isToken,
	type TokenGroup,
	walk,
} from "./tree.js";

const names = (group: TokenGroup | undefined) =>
	[...walk(group ?? {})].map(([path]) => path.join("-"));

const group = (name: string): TokenGroup => {
	const node = designTokens[name];
	if (!node || isToken(node)) throw new Error(`Missing token group ${name}`);
	return node;
};

const variables = (name: string, suffix = "") =>
	Object.fromEntries(
		names(group(name)).map((key) => [key, `var(--cv-${name}-${key}${suffix})`]),
	);

const springs = Object.keys(group("spring"));

const breakpoints = Object.fromEntries(
	[...walk(group("breakpoint"))].map(([[name = ""], token]) => {
		const { value, unit } = token.$value as Dimension;
		return [name, `${value}${unit}`];
	}),
);

const easings = {
	...variables("ease"),
	...Object.fromEntries(
		springs.map((name) => [`spring-${name}`, `var(--cv-spring-${name})`]),
	),
};

const durations = {
	...variables("duration"),
	...Object.fromEntries(
		springs.map((name) => [
			`spring-${name}`,
			`var(--cv-spring-${name}-duration)`,
		]),
	),
};

export function tailwindThemeCss(): string {
	const namespaces: Record<string, Record<string, string>> = {
		color: variables("color"),
		font: { sans: "var(--cv-font-body)", ...variables("font") },
		"font-weight": variables("font-weight"),
		radius: variables("radius"),
		shadow: variables("shadow"),
		ease: easings,
		"transition-duration": durations,
		"z-index": variables("z-index"),
		breakpoint: breakpoints,
	};
	const text = names(group("text")).flatMap((size) => [
		`--text-${size}: var(--cv-text-${size});`,
		...["line-height", "letter-spacing", "font-weight"].map(
			(property) =>
				`--text-${size}--${property}: var(--cv-text-${size}-${property});`,
		),
	]);
	return cssRule("@theme inline", [
		"--spacing: var(--cv-space-1);",
		...Object.entries(namespaces).flatMap(([namespace, values]) =>
			Object.entries(values).map(
				([name, value]) => `--${namespace}-${name}: ${value};`,
			),
		),
		...text,
	]);
}

const translucent = (value: string) =>
	`color-mix(in oklab, ${value} calc(<alpha-value> * 100%), transparent)`;

export const tailwindPreset = {
	theme: {
		extend: {
			colors: Object.fromEntries(
				Object.entries(variables("color")).map(([name, value]) => [
					name,
					translucent(value),
				]),
			),
			fontFamily: { sans: "var(--cv-font-body)", ...variables("font") },
			fontWeight: variables("font-weight"),
			fontSize: Object.fromEntries(
				names(group("text")).map((size): [string, TailwindFontSize] => [
					size,
					[
						`var(--cv-text-${size})`,
						{
							lineHeight: `var(--cv-text-${size}-line-height)`,
							letterSpacing: `var(--cv-text-${size}-letter-spacing)`,
							fontWeight: `var(--cv-text-${size}-font-weight)`,
						},
					],
				]),
			),
			spacing: variables("space"),
			borderRadius: variables("radius"),
			boxShadow: variables("shadow"),
			transitionTimingFunction: easings,
			transitionDuration: durations,
			zIndex: variables("z-index"),
			screens: breakpoints,
		},
	},
};

type TailwindFontSize = [
	size: string,
	settings: { lineHeight: string; letterSpacing: string; fontWeight: string },
];
