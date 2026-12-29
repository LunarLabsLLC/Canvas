import { duration } from "../../../tokens/src/scale/motion.js";
import { sequence, textLayer } from "../internal/text.js";
import { animate } from "../primitives/animate.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";

export function rotatingWords(
	element: HTMLElement,
	words: readonly string[],
	options: MotionConfig & { interval?: number } = {},
) {
	const { quality, reduced } = motionSettings(element, options);
	if (reduced || !words.length) return () => {};
	const { visual, restore } = textLayer(element);
	const all = [...words, element.textContent];
	const interval = options.interval ?? duration.slower * 2;
	let current = -1,
		animation: Animation | undefined;
	const stop = sequence(
		element,
		options,
		interval * words.length,
		(progress) => {
			const index = Math.floor(progress * words.length);
			if (index === current) return;
			current = index;
			animation?.cancel();
			visual.textContent = all[index] ?? "";
			animation = animate(
				visual,
				quality === "low"
					? { opacity: [0, 1] }
					: { translate: ["0 30%", "none"], opacity: [0, 1] },
				{ ...options, duration: Math.min(interval, duration.slow) },
			);
			if (progress === 1)
				void (animation?.finished ?? Promise.resolve()).then(restore, restore);
		},
	);
	return () => {
		animation?.cancel();
		stop();
		restore();
	};
}
