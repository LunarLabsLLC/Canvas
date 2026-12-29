import { capture } from "../internal/pointer.js";
import { animate, type MotionOptions } from "./animate.js";
import { motionSettings } from "./config.js";
export function press(
	element: HTMLElement,
	options: MotionOptions & { scale?: number } = {},
) {
	let animation: Animation | undefined;
	const set = (active: boolean) => {
		const { reduced, quality } = motionSettings(element, options);
		animation?.cancel();
		if (reduced) return;
		const frames =
			quality === "low"
				? { opacity: active ? [1, 0.7] : [0.7, 1] }
				: {
						scale: active
							? [1, options.scale ?? 0.94]
							: [options.scale ?? 0.94, 1],
					};
		animation = animate(element, frames, {
			spring: "snappy",
			...options,
			fill: active ? "forwards" : "none",
		});
	};
	const controller = capture(
		element,
		() => set(true),
		() => {},
		() => set(false),
	);
	const { signal } = controller;
	for (const type of ["keydown", "keyup"] as const)
		element.addEventListener(
			type,
			(event) => {
				if (!event.repeat && (event.key === " " || event.key === "Enter"))
					set(type === "keydown");
			},
			{ signal },
		);
	element.addEventListener("blur", () => animation?.cancel(), { signal });
	return () => {
		controller.abort();
		animation?.cancel();
	};
}
