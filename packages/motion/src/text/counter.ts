import { duration } from "../../../tokens/src/scale/motion.js";
import { sequence, textLayer } from "../internal/text.js";
import type { MotionConfig } from "../primitives/config.js";

export function counter(
	element: HTMLElement,
	to: number,
	options: MotionConfig & {
		from?: number;
		duration?: number;
		locale?: string;
		format?: Intl.NumberFormatOptions;
	} = {},
) {
	const { from = 0, locale, format = { maximumFractionDigits: 0 } } = options;
	const formatter = new Intl.NumberFormat(locale, format);
	const numeric = element.style.fontVariantNumeric;
	element.style.fontVariantNumeric = "tabular-nums";
	const { visual, restore } = textLayer(element, formatter.format(to));
	const stop = sequence(
		element,
		options,
		options.duration ?? duration.slower * 2,
		(progress) => {
			const value = to - (to - from) * (1 - progress) ** 3;
			visual.textContent = formatter.format(progress === 1 ? to : value);
		},
	);
	return () => {
		stop();
		restore();
		element.style.fontVariantNumeric = numeric;
	};
}
