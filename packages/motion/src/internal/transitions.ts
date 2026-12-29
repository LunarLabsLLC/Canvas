import { duration, ease } from "../../../tokens/src/scale/motion.js";
import {
	type MotionConfig,
	motionSettings,
	observeMotion,
} from "../primitives/config.js";

let serial = 0;
export function transitions(
	root: HTMLElement,
	options: MotionConfig & { duration?: number },
	css: (selector: string, time: string, simple: boolean) => string,
) {
	const sheet = root.ownerDocument.createElement("style");
	const key = `data-cv-motion-${++serial}`;
	root.setAttribute(key, "");
	root.ownerDocument.head.append(sheet);
	const { quality } = motionSettings(root, options);
	const simple = quality === "low";
	const length = Math.max(0, Number(options.duration ?? duration.base));
	let visible = true;
	const paused = new Set<Animation>();
	function pause() {
		for (const animation of root.getAnimations?.({ subtree: true }) ?? []) {
			if (
				"transitionProperty" in animation &&
				animation.playState === "running"
			) {
				animation.pause();
				paused.add(animation);
			}
		}
	}
	function resume() {
		for (const animation of paused)
			if (animation.playState === "paused") animation.play();
		paused.clear();
	}
	const run = () => {
		if (!visible) pause();
	};
	root.addEventListener("transitionrun", run);
	const stop = observeMotion(root, options, (shown, reduced) => {
		const time = `${reduced ? 0 : length}ms cubic-bezier(${ease.out})`;
		const rules = css(`[${key}]`, time, simple || reduced);
		if (sheet.textContent !== rules) sheet.textContent = rules;
		visible = shown;
		if (shown) resume();
		else pause();
	});
	return () => {
		stop();
		resume();
		root.removeEventListener("transitionrun", run);
		root.removeAttribute(key);
		sheet.remove();
	};
}
