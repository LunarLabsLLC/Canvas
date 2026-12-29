import { follow, overlay } from "../internal/follow.js";
import type { MotionConfig } from "../primitives/config.js";

export function cursor(
	element: HTMLElement,
	options: MotionConfig & { size?: number } = {},
) {
	const { layer, remove } = overlay(element);
	Object.assign(layer.style, {
		width: `${options.size ?? 32}px`,
		aspectRatio: "1",
		border: "2px solid currentColor",
	});
	const stop = follow(element, options, (point) => {
		layer.style.opacity = point ? "1" : "0";
		if (point)
			layer.style.transform = `translate(${point.x * point.width}px,${point.y * point.height}px)`;
	});
	return () => {
		stop();
		remove();
	};
}
