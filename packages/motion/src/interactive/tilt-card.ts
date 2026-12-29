import { follow, overlay } from "../internal/follow.js";
import { animate } from "../primitives/animate.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";

export function tiltCard(
	element: HTMLElement,
	options: MotionConfig & { angle?: number } = {},
) {
	const { layer, remove } = overlay(element);
	const original = element.style.transform;
	const angle = options.angle ?? 8;
	const spotlight = motionSettings(element, options).quality === "high";
	Object.assign(layer.style, {
		width: "120%",
		aspectRatio: "1",
		background: "radial-gradient(circle,rgba(255,255,255,.24),transparent 65%)",
	});
	let animation: Animation | undefined;
	const stop = follow(element, options, (point) => {
		const before = element.style.transform;
		animation?.cancel();
		if (point) {
			const { x, y, width, height } = point;
			element.style.transform = `perspective(800px) rotateX(${-2 * y * angle}deg) rotateY(${2 * x * angle}deg)`;
			if (spotlight) {
				layer.style.opacity = "1";
				layer.style.transform = `translate(${x * width}px,${y * height}px)`;
			}
		} else {
			layer.style.opacity = "0";
			element.style.transform = original;
			if (before !== original)
				animation = animate(
					element,
					{ transform: [before, original || "none"] },
					{ ...options, spring: "smooth" },
				);
		}
	});
	return () => {
		stop();
		animation?.cancel();
		remove();
	};
}
