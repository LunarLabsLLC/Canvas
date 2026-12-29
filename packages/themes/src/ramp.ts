import {
	fitSrgb,
	formatOklch,
	palette,
	parseHex,
	parseOklch,
	type Ramp,
	type Step,
	steps,
	toHex,
} from "@lunarlabs/canvas-tokens";

export function accentRamp(accent: string): { ramp: Ramp; anchor: Step } {
	const color = fitSrgb(
		accent.startsWith("#") ? parseHex(accent) : parseOklch(accent),
	);
	if (color.alpha < 1) throw new Error("An accent colour must be opaque");

	const brand = (step: Step) => parseOklch(palette.primary[step].oklch);
	const distance = (step: Step) => Math.abs(brand(step).l - color.l);
	const anchor = steps.reduce((nearest, step) =>
		distance(step) < distance(nearest) ? step : nearest,
	);
	const saturation = color.c / brand(anchor).c;

	const swatch = (step: Step) => {
		const { l, c } = brand(step);
		const tone =
			step === anchor
				? color
				: fitSrgb({ l, c: c * saturation, h: color.h, alpha: 1 });
		return { oklch: formatOklch(tone), hex: toHex(tone) };
	};
	return {
		anchor,
		ramp: Object.fromEntries(steps.map((step) => [step, swatch(step)])) as Ramp,
	};
}
