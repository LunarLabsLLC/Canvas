import {
	composite,
	contrastRatio,
	resolveColor,
	type SemanticColorName,
	toRgb,
} from "@lunarlabs/canvas-tokens";
import { recipesFor, type Theme } from "../themes.js";
import { type ContrastPair, pages, pairs } from "./pairs.js";

export interface ContrastResult extends ContrastPair {
	ratio: number;
	required: number;
	passes: boolean;
	passesLargeText: boolean;
}

const colorOf = (theme: Theme, name: SemanticColorName) =>
	resolveColor(theme.colors[name], theme.palette);

export const groundOf = (theme: Theme, { background, page }: ContrastPair) =>
	composite(colorOf(theme, background), toRgb(colorOf(theme, page)));

export function measure(theme: Theme, pair: ContrastPair): number {
	const ground = groundOf(theme, pair);
	return contrastRatio(
		composite(colorOf(theme, pair.foreground), ground),
		ground,
	);
}

export const isTranslucent = (theme: Theme, { background }: ContrastPair) =>
	colorOf(theme, background).alpha < 1;

export function requiredRatios({
	base,
	palette,
}: Theme): Record<ContrastPair["kind"], number> {
	const { textRatio, interfaceRatio, borderRatio } = recipesFor(palette)[base];
	return { text: textRatio, interface: interfaceRatio, border: borderRatio };
}

export function checkContrast(theme: Theme): ContrastResult[] {
	const ratios = requiredRatios(theme);
	return pairs
		.filter(
			(pair) =>
				pair.page === pages[0] ||
				pair.page === pair.background ||
				isTranslucent(theme, pair),
		)
		.map((pair) => {
			const ratio = measure(theme, pair);
			const required = ratios[pair.kind];
			return {
				...pair,
				ratio,
				required,
				passes: ratio >= required,
				passesLargeText: pair.kind === "text" && ratio >= ratios.interface,
			};
		});
}
