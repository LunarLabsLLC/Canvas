import { animate, type MotionOptions } from "./animate.js";
import { motionSettings } from "./config.js";

export function flip(
	elements: Iterable<HTMLElement>,
	change: () => void,
	options: MotionOptions = {},
) {
	const items = Array.from(elements).filter(
		(item) => !motionSettings(item, options).reduced,
	);
	const first = items.map((item) => item.getBoundingClientRect());
	change();
	const last = items.map((item) => item.getBoundingClientRect());
	return items.map((item, i) => {
		const a = first[i],
			b = last[i];
		if (!a || !b?.width || !b.height) return undefined;
		const x = a.left - b.left,
			y = a.top - b.top;
		if (!x && !y && a.width === b.width && a.height === b.height)
			return undefined;
		return animate(
			item,
			[
				{
					transformOrigin: "0 0",
					transform: `translate(${x}px,${y}px) scale(${a.width / b.width},${a.height / b.height})`,
				},
				{ transformOrigin: "0 0", transform: "none" },
			],
			{ spring: "smooth", ...options },
		);
	});
}
