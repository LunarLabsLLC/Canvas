import { duration } from "../../../tokens/src/scale/motion.js";
import { graphemes, sequence } from "../internal/text.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";
import { characterSlots } from "./split-text.js";

export function characterTransition(
	element: HTMLElement,
	from: string,
	options: MotionConfig & { duration?: number } = {},
) {
	const { reduced, quality } = motionSettings(element, options);
	if (reduced) return () => {};
	const old = graphemes(from).filter((char) => char.trim());
	const { parts, restore, letters: final } = characterSlots(element);
	const stop = sequence(
		element,
		options,
		options.duration ?? duration.slower,
		(progress) => {
			if (progress === 1) {
				restore();
				return;
			}
			parts.forEach((part, i) => {
				const phase = Math.min(1, Math.max(0, progress * 2 - i / parts.length));
				const char = phase < 0.5 ? (old[i] ?? "") : (final[i] ?? "");
				if (part.textContent !== char) part.textContent = char;
				if (quality !== "low")
					part.style.opacity = String(Math.abs(phase * 2 - 1));
			});
		},
	);
	return () => {
		stop();
		restore();
	};
}
