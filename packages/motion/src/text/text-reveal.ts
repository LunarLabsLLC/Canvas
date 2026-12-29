import type { MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";
import { stagger } from "../primitives/stagger.js";
import { type SplitBy, splitText } from "./split-text.js";

export function textReveal(
	element: HTMLElement,
	options: MotionOptions & { by?: SplitBy; interval?: number } = {},
) {
	const { quality, reduced } = motionSettings(element, options);
	if (reduced) return () => {};
	const { parts, restore } = splitText(element, options.by ?? "words");
	const animations = stagger(
		parts,
		quality === "high"
			? { opacity: [0, 1], filter: ["blur(4px)", "none"] }
			: { opacity: [0, 1] },
		options,
	);
	void Promise.allSettled(animations.map((a) => a?.finished)).then(restore);
	return () => {
		for (const animation of animations) animation?.cancel();
		restore();
	};
}
