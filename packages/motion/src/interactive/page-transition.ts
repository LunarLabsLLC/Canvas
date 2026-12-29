import { duration } from "../../../tokens/src/scale/motion.js";
import { animate, type MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";
import { sharedElement } from "../primitives/shared-element.js";

export async function pageTransition(
	page: HTMLElement,
	navigate: () => void | Promise<void>,
	options: MotionOptions = {},
) {
	const { quality, reduced } = motionSettings(page, options);
	if (reduced || page.ownerDocument.hidden) return navigate();
	if (
		typeof page.ownerDocument.startViewTransition === "function" &&
		quality !== "low"
	) {
		await sharedElement(page, navigate, options);
		return;
	}
	await navigate();
	const frames =
		quality === "low"
			? { opacity: [0, 1] }
			: { opacity: [0, 1], translate: ["0 8px", "none"] };
	await animate(page, frames, {
		duration: duration.base,
		...options,
	})?.finished.catch(() => {});
}
