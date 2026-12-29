import { duration, ease } from "../../../tokens/src/scale/motion.js";
import { type MotionConfig, motionSettings, observeMotion } from "./config.js";
import { type SpringPreset, solveSpring } from "./spring.js";

export interface MotionOptions extends MotionConfig {
	duration?: number;
	delay?: number;
	easing?: string;
	spring?: SpringPreset;
	fill?: FillMode;
}

export function animate(
	element: Element | null,
	frames: Keyframe[] | PropertyIndexedKeyframes,
	options: MotionOptions = {},
) {
	if (!element?.animate) return;
	const { quality, reduced } = motionSettings(element, options);
	const curve =
		options.spring && !reduced
			? solveSpring(options.spring, quality)
			: undefined;
	const easing = curve
		? `linear(${curve.points.join(",")})`
		: (options.easing ?? `cubic-bezier(${ease.out})`);
	const time = options.duration ?? curve?.duration ?? duration.slow;
	const animation = element.animate(frames, {
		duration: reduced
			? 0
			: quality === "low"
				? Math.min(time, duration.base)
				: time,
		delay: reduced ? 0 : (options.delay ?? 0),
		easing:
			curve &&
			!element.ownerDocument.defaultView?.CSS?.supports(
				"animation-timing-function",
				easing,
			)
				? `cubic-bezier(${ease.out})`
				: easing,
		fill: options.fill ?? "backwards",
	});
	let paused = false;
	const stop = observeMotion(element, options, (visible, reduce) => {
		if (reduce) animation.finish();
		else if (!visible && animation.playState === "running") {
			animation.pause();
			paused = true;
		} else if (visible && paused) {
			paused = false;
			animation.play();
		}
	});
	animation.finished.then(stop, stop);
	return animation;
}
