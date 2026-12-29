import {
	fitSrgb,
	formatOklch,
	type Oklch,
	palette,
	parseHex,
	parseOklch,
	type Ramp,
	type Step,
	steps,
	toHex,
} from "@lunarlabs/canvas-tokens";

export interface NeutralTint {
	hue: number;
	strength: number;
}

export const parseColor = (color: string) =>
	fitSrgb(color.startsWith("#") ? parseHex(color) : parseOklch(color));

function retint(
	source: Ramp,
	hue: number,
	chromaScale: number,
	fixed?: { step: Step; color: Oklch },
): Ramp {
	const swatch = (step: Step) => {
		const { l, c } = parseOklch(source[step].oklch);
		const tone =
			step === fixed?.step
				? fixed.color
				: fitSrgb({ l, c: c * chromaScale, h: hue, alpha: 1 });
		const oklch = formatOklch(tone);
		return { oklch, hex: toHex(parseOklch(oklch)) };
	};
	return Object.fromEntries(steps.map((step) => [step, swatch(step)])) as Ramp;
}

export const neutralRamp = ({ hue, strength }: NeutralTint) =>
	retint(palette.neutral, hue, strength);

export function accentRamp(accent: string): { ramp: Ramp; anchor: Step } {
	const color = parseColor(accent);
	const brand = (step: Step) => parseOklch(palette.primary[step].oklch);
	const distance = (step: Step) => Math.abs(brand(step).l - color.l);
	const anchor = steps.reduce((nearest, step) =>
		distance(step) < distance(nearest) ? step : nearest,
	);
	return {
		anchor,
		ramp: retint(palette.primary, color.h, color.c / brand(anchor).c, {
			step: anchor,
			color,
		}),
	};
}
