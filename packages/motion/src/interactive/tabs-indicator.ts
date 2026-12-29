import { animate, type MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";

export function tabsIndicator(list: HTMLElement, options: MotionOptions = {}) {
	const mark = list.querySelector<HTMLElement>(
		".cv-tabs-indicator,[data-indicator]",
	);
	if (!mark) return () => {};
	const { transition } = mark.style;
	mark.style.transition = "none";
	let animation: Animation | undefined;
	const vertical = list.getAttribute("aria-orientation") === "vertical";
	const position = () =>
		parseFloat(
			mark.style.getPropertyValue(
				vertical ? "--active-tab-top" : "--active-tab-left",
			),
		);
	const size = () =>
		parseFloat(
			mark.style.getPropertyValue(
				vertical ? "--active-tab-height" : "--active-tab-width",
			),
		);
	let start = position(),
		length = size();
	function move() {
		const next = position(),
			width = size();
		const offset = start - next,
			ratio = length / width;
		start = next;
		length = width;
		if (
			!Number.isFinite(ratio) ||
			!Number.isFinite(offset) ||
			(!offset && ratio === 1)
		)
			return;
		animation?.cancel();
		const { reduced, quality } = motionSettings(list, options);
		if (reduced) return;
		const axis = vertical ? "Y" : "X";
		const frames =
			quality === "low"
				? { opacity: [0, 1] }
				: {
						transformOrigin: ["0 0", "0 0"],
						transform: [
							`translate${axis}(${offset}px) scale${axis}(${ratio})`,
							"none",
						],
					};
		animation = animate(mark, frames, { spring: "snappy", ...options });
	}
	const observer = new MutationObserver(move);
	observer.observe(mark, { attributes: true, attributeFilter: ["style"] });
	return () => {
		observer.disconnect();
		animation?.cancel();
		mark.style.transition = transition;
	};
}
