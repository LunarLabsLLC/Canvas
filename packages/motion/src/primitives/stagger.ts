import { duration } from "../../../tokens/src/scale/motion.js";
import { animate, type MotionOptions } from "./animate.js";
import { motionSettings } from "./config.js";

export function stagger(
	elements: Iterable<Element>,
	frames: Keyframe[] | PropertyIndexedKeyframes,
	options: MotionOptions & { interval?: number } = {},
) {
	const items = Array.from(elements);
	const { quality } = motionSettings(items[0], options);
	const step = Math.min(
		options.interval ?? duration.instant / 2,
		duration.slower / Math.max(1, items.length - 1),
	);
	const group = quality === "low" ? 4 : quality === "medium" ? 2 : 1;
	return items.map((element, index) =>
		animate(element, frames, {
			...options,
			delay: (options.delay ?? 0) + Math.floor(index / group) * group * step,
		}),
	);
}
