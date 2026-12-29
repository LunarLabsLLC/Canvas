import { animate, type MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";

export function blurReveal(
	element: HTMLElement,
	options: MotionOptions & { radius?: number } = {},
) {
	const { quality, reduced } = motionSettings(element, options);
	if (reduced) return () => {};
	const radius = Math.min(
		options.radius ?? 8,
		quality === "high" ? 16 : quality === "medium" ? 4 : 0,
	);
	const animation = animate(
		element,
		{ filter: [`blur(${radius}px)`, "none"], opacity: [0, 1] },
		options,
	);
	return () => animation?.cancel();
}
