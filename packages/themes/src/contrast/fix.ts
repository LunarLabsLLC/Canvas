import {
	contrastRatio,
	fitSrgb,
	formatOklch,
	parseOklch,
	resolveColor,
	type SemanticColorName,
	toRgb,
} from "@lunarlabs/canvas-tokens";
import type { ColorOverrides } from "../create/settings.js";
import type { Theme } from "../themes.js";
import { groundOf, isTranslucent, measure, requiredRatios } from "./check.js";
import { type ContrastPair, pairs } from "./pairs.js";

const BLACK = "oklch(0 0 0)";
const WHITE = "oklch(1 0 0)";
const LIGHTNESS_STEP = 0.005;
const ROUNDING_MARGIN = 0.02;
const MAX_PASSES = 4;

const recolor = (theme: Theme, name: SemanticColorName, value: string) => ({
	...theme,
	colors: { ...theme.colors, [name]: value },
});

const passes = (
	theme: Theme,
	affected: readonly ContrastPair[],
	margin = 0,
) => {
	const ratios = requiredRatios(theme);
	return affected.filter(
		(pair) => measure(theme, pair) >= ratios[pair.kind] + margin,
	);
};

function adjustLightness(
	theme: Theme,
	name: SemanticColorName,
	affected: readonly ContrastPair[],
): Theme | undefined {
	const current = resolveColor(theme.colors[name], theme.palette);
	for (let shift = 0; shift < 1 + LIGHTNESS_STEP; shift += LIGHTNESS_STEP)
		for (const l of [current.l - shift, current.l + shift]) {
			const tone = { ...current, l: Math.min(1, Math.max(0, l)) };
			const candidate = recolor(theme, name, formatOklch(fitSrgb(tone)));
			const readable = passes(candidate, affected, ROUNDING_MARGIN);
			if (readable.length === affected.length) return candidate;
		}
	return undefined;
}

const inkGroup = ({ foreground }: ContrastPair) =>
	foreground === "on-action-primary" || foreground === "on-action-danger"
		? foreground
		: "page";

function inkFor(theme: Theme, group: string): string {
	const ratios = requiredRatios(theme);
	const members = pairs.filter((pair) => inkGroup(pair) === group);
	const readable = (ink: string) =>
		members.filter(
			(pair) =>
				contrastRatio(toRgb(parseOklch(ink)), groundOf(theme, pair)) >=
				ratios[pair.kind],
		).length;
	const [preferred, other] =
		theme.scheme === "light" ? [BLACK, WHITE] : [WHITE, BLACK];
	return readable(other) > readable(preferred) ? other : preferred;
}

function moveGrounds(theme: Theme, affected: readonly ContrastPair[]): Theme {
	const layers = (pair: ContrastPair) =>
		isTranslucent(theme, pair)
			? [pair.page, pair.background]
			: [pair.background];
	return [...new Set(affected.flatMap(layers))].reduce(
		(moved, ground) =>
			adjustLightness(
				moved,
				ground,
				affected.filter((pair) => layers(pair).includes(ground)),
			) ?? moved,
		theme,
	);
}

export function fixContrast(theme: Theme): ColorOverrides {
	const inks = Object.fromEntries(
		[...new Set(pairs.map(inkGroup))].map((group) => [
			group,
			inkFor(theme, group),
		]),
	);
	let fixed = theme;
	for (let pass = 0; pass < MAX_PASSES; pass++)
		for (const foreground of new Set(pairs.map((pair) => pair.foreground))) {
			const affected = pairs.filter((pair) => pair.foreground === foreground);
			if (passes(fixed, affected).length === affected.length) continue;
			const ink = affected[0] && inks[inkGroup(affected[0])];
			fixed =
				adjustLightness(fixed, foreground, affected) ??
				moveGrounds(recolor(fixed, foreground, ink ?? BLACK), affected);
		}
	const names = Object.keys(theme.colors) as SemanticColorName[];
	return Object.fromEntries(
		names
			.filter((name) => fixed.colors[name] !== theme.colors[name])
			.map((name) => [name, fixed.colors[name]]),
	);
}
