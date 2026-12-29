import { duration } from "../../../tokens/src/scale/motion.js";
import { sequence } from "../internal/text.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";
import { characterSlots } from "./split-text.js";

export function scramble(
	element: HTMLElement,
	options: MotionConfig & { duration?: number } = {},
) {
	const { quality, reduced } = motionSettings(element, options);
	if (reduced) return () => {};
	const { parts, restore, letters: chars } = characterSlots(element);
	const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ";
	const time = options.duration ?? duration.slower * 2;
	let tick = -1;
	const stop = sequence(element, options, time, (progress) => {
		if (progress === 1) {
			restore();
			return;
		}
		const frame = Math.floor(
			(progress * time) /
				(quality === "low" ? duration.fast : duration.instant),
		);
		if (frame === tick) return;
		tick = frame;
		const fixed = Math.floor(progress * parts.length);
		for (const [i, part] of parts.entries()) {
			const char =
				i < fixed ? chars[i] : alphabet[(i * 7 + tick * 3) % alphabet.length];
			if (char && part.textContent !== char) part.textContent = char;
		}
	});
	return () => {
		stop();
		restore();
	};
}
