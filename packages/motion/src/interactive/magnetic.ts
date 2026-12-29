import { follow } from "../internal/follow.js";
import { animate } from "../primitives/animate.js";
import type { MotionConfig } from "../primitives/config.js";

export function magnetic(
	element: HTMLElement,
	options: MotionConfig & { distance?: number } = {},
) {
	const original = element.style.translate;
	const distance = options.distance ?? 12;
	let animation: Animation | undefined;
	const stop = follow(element, options, (point) => {
		const before = element.style.translate;
		animation?.cancel();
		if (point)
			element.style.translate = `${point.x * distance * 2}px ${point.y * distance * 2}px`;
		else {
			element.style.translate = original;
			if (before !== original)
				animation = animate(
					element,
					{ translate: [before, original || "none"] },
					{ ...options, spring: "smooth" },
				);
		}
	});
	return () => {
		stop();
		animation?.cancel();
	};
}
