import {
	composite,
	contrastRatio,
	formatOklch,
	type Oklch,
	parseOklch,
	type Rgb,
	toRgb,
} from "./math.js";
import {
	type Palette,
	palette,
	type RampName,
	type Step,
	steps,
} from "./palette.js";

export type Scheme = "light" | "dark";

export interface SemanticRecipe {
	scheme: Scheme;
	background: string;
	surface: string;
	surfaceElevated: string;
	textRatio: number;
	interfaceRatio: number;
	borderRatio: number;
	primaryStep?: Step;
}

const WHITE = "oklch(1 0 0)";
const REFERENCE_PATTERN = /^\{color\.([\w-]+)\.(\d+)\}$/;

const preferences = {
	light: {
		ink: 950,
		secondaryText: 600,
		tertiaryText: 500,
		disabledText: 400,
		accentText: 600,
		fill: 600,
		border: 200,
		strongBorder: 400,
		focus: 500,
		statusText: 700,
		statusGround: 50,
		statusBorder: 200,
		selected: 100,
		hoverAlpha: 0.04,
		secondaryAlpha: [0.07, 0.11, 0.15],
	},
	dark: {
		ink: 50,
		secondaryText: 300,
		tertiaryText: 400,
		disabledText: 500,
		accentText: 400,
		fill: 400,
		border: 700,
		strongBorder: 500,
		focus: 400,
		statusText: 300,
		statusGround: 950,
		statusBorder: 800,
		selected: 900,
		hoverAlpha: 0.045,
		secondaryAlpha: [0.09, 0.14, 0.19],
	},
} as const;

export const reference = (ramp: RampName, step: Step) =>
	`{color.${ramp}.${step}}`;

export function resolveColor(value: string, ramps: Palette = palette): Oklch {
	const match = REFERENCE_PATTERN.exec(value);
	if (!match) return parseOklch(value);
	const swatch = ramps[match[1] as RampName]?.[Number(match[2]) as Step];
	if (!swatch) throw new Error(`Unknown colour token ${value}`);
	return parseOklch(swatch.oklch);
}

export function semanticColors(ramps: Palette, recipe: SemanticRecipe) {
	const { scheme, background, surface, surfaceElevated } = recipe;
	const prefer = preferences[scheme];
	const direction = scheme === "light" ? 1 : -1;

	const overlay = (alpha: number) =>
		formatOklch({ ...parseOklch(ramps.neutral[prefer.ink].oklch), alpha });
	const rgb = (value: string) => toRgb(resolveColor(value, ramps));

	const hover = overlay(prefer.hoverAlpha);
	const selected = reference("primary", prefer.selected);
	const grounds = [background, surface, surfaceElevated].map(rgb);
	const interactiveGrounds = [
		...grounds,
		...grounds.map((ground) => composite(parseOklch(hover), ground)),
		rgb(selected),
	];

	const stepsFrom = (step: Step) => {
		const start = steps.indexOf(step);
		return direction === 1
			? steps.slice(start)
			: steps.slice(0, start + 1).reverse();
	};

	const readable = (
		ramp: RampName,
		from: Step,
		ratio: number,
		against: Rgb[],
	) => {
		const step = stepsFrom(from).find((candidate) =>
			against.every(
				(ground) =>
					contrastRatio(rgb(reference(ramp, candidate)), ground) >= ratio,
			),
		);
		if (!step)
			throw new Error(
				`No ${ramp} step from ${from} reaches ${ratio}:1 in the ${scheme} scheme`,
			);
		return reference(ramp, step);
	};

	const fill = (ramp: RampName, from: Step) => {
		const labels = [WHITE, reference("neutral", 950)];
		const passes = (label: string, step: Step | undefined) =>
			step !== undefined &&
			contrastRatio(rgb(label), rgb(reference(ramp, step))) >= recipe.textRatio;
		for (const rest of stepsFrom(from)) {
			const label = labels.find((candidate) => passes(candidate, rest));
			if (!label) continue;
			const index = steps.indexOf(rest);
			const away = label === WHITE ? 1 : -1;
			const shift =
				passes(label, steps[index + away]) &&
				passes(label, steps[index + 2 * away])
					? away
					: -away;
			const [hovered = rest, pressed = rest] = [
				steps[index + shift],
				steps[index + 2 * shift],
			];
			return {
				label,
				rest: reference(ramp, rest),
				hover: reference(ramp, hovered),
				active: reference(ramp, pressed),
			};
		}
		throw new Error(`No ${ramp} step from ${from} supports a readable label`);
	};

	const status = (ramp: RampName) => {
		const ground = reference(ramp, prefer.statusGround);
		return {
			fg: readable(ramp, prefer.statusText, recipe.textRatio, [
				...grounds,
				rgb(ground),
			]),
			bg: ground,
			border: readable(ramp, prefer.statusBorder, recipe.borderRatio, grounds),
		};
	};

	const primary = fill("primary", recipe.primaryStep ?? prefer.fill);
	const danger = fill("error", prefer.fill);
	const success = status("success");
	const warning = status("warning");
	const error = status("error");
	const info = status("info");
	const [secondaryRest, secondaryHover, secondaryActive] =
		prefer.secondaryAlpha;
	const disabled = overlay(secondaryRest);
	const text = (ramp: RampName, from: Step) =>
		readable(ramp, from, recipe.textRatio, interactiveGrounds);

	return {
		background,
		surface,
		"surface-elevated": surfaceElevated,
		"text-primary": text("neutral", prefer.ink),
		"text-secondary": text("neutral", prefer.secondaryText),
		"text-tertiary": text("neutral", prefer.tertiaryText),
		"text-disabled": reference("neutral", prefer.disabledText),
		"text-accent": text("primary", prefer.accentText),
		"action-primary": primary.rest,
		"action-primary-hover": primary.hover,
		"action-primary-active": primary.active,
		"action-primary-disabled": disabled,
		"on-action-primary": primary.label,
		"action-secondary": overlay(secondaryRest),
		"action-secondary-hover": overlay(secondaryHover),
		"action-secondary-active": overlay(secondaryActive),
		"action-secondary-disabled": disabled,
		"on-action-secondary": reference("neutral", prefer.ink),
		"action-danger": danger.rest,
		"action-danger-hover": danger.hover,
		"action-danger-active": danger.active,
		"on-action-danger": danger.label,
		border: readable("neutral", prefer.border, recipe.borderRatio, grounds),
		"border-strong": readable(
			"neutral",
			prefer.strongBorder,
			recipe.interfaceRatio,
			grounds,
		),
		"focus-ring": readable(
			"primary",
			prefer.focus,
			recipe.interfaceRatio,
			interactiveGrounds,
		),
		hover,
		selected,
		disabled,
		"success-fg": success.fg,
		"success-bg": success.bg,
		"success-border": success.border,
		"warning-fg": warning.fg,
		"warning-bg": warning.bg,
		"warning-border": warning.border,
		"error-fg": error.fg,
		"error-bg": error.bg,
		"error-border": error.border,
		"info-fg": info.fg,
		"info-bg": info.bg,
		"info-border": info.border,
	};
}

export type SemanticColors = ReturnType<typeof semanticColors>;
export type SemanticColorName = keyof SemanticColors;

export const lightRecipe: SemanticRecipe = {
	scheme: "light",
	background: WHITE,
	surface: reference("neutral", 50),
	surfaceElevated: WHITE,
	textRatio: 4.5,
	interfaceRatio: 3,
	borderRatio: 1,
};

export const semantic: SemanticColors = semanticColors(palette, lightRecipe);
