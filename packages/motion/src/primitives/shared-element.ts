import { duration } from "../../../tokens/src/scale/motion.js";
import { animate, type MotionOptions } from "./animate.js";
import { motionSettings, observeMotion } from "./config.js";

let serial = 0;
const originalNames = new WeakMap<HTMLElement, string>();
export async function sharedElement(
	element: HTMLElement,
	change: () => void | Promise<void>,
	options: MotionOptions = {},
) {
	const doc = element.ownerDocument;
	const settings = motionSettings(element, options);
	if (settings.reduced || doc.hidden) return change();
	if (!doc.startViewTransition || settings.quality === "low") {
		await change();
		await animate(
			element,
			{ opacity: [0, 1] },
			{ duration: duration.base, ...options },
		)?.finished.catch(() => {});
		return;
	}
	const name = `cv-motion-${++serial}`;
	const previous =
		originalNames.get(element) ?? element.style.viewTransitionName;
	originalNames.set(element, previous);
	element.style.viewTransitionName = name;
	const transition = doc.startViewTransition(change);
	const stop = observeMotion(element, options, (visible, reduced) => {
		if (!visible || reduced) transition.skipTransition();
	});
	try {
		await transition.ready.catch(() => {});
		for (const animation of doc.getAnimations()) {
			const effect = animation.effect as KeyframeEffect | null;
			if (effect?.pseudoElement?.endsWith(`(${name})`))
				effect.updateTiming({ duration: options.duration ?? duration.slow });
		}
		await transition.finished;
	} finally {
		stop();
		if (element.style.viewTransitionName === name) {
			element.style.viewTransitionName = previous;
			originalNames.delete(element);
		}
	}
}
