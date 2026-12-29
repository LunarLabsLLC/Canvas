import { duration } from "../../../tokens/src/scale/motion.js";
import { sequence } from "../internal/text.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";
import { splitText } from "./split-text.js";

export function typing(
	element: HTMLElement,
	options: MotionConfig & { interval?: number } = {},
) {
	if (motionSettings(element, options).reduced) return () => {};
	const { parts, restore } = splitText(element);
	let next = 0;
	for (const part of parts) part.style.opacity = "0";
	const stop = sequence(
		element,
		options,
		parts.length * (options.interval ?? duration.instant),
		(progress) => {
			while (next < parts.length * progress) {
				const part = parts[next++];
				if (part) part.style.opacity = "1";
			}
			if (progress === 1) restore();
		},
	);
	return () => {
		stop();
		restore();
	};
}
