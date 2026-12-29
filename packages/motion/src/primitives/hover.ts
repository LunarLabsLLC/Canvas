import { capture } from "../internal/pointer.js";
import { animate, type MotionOptions } from "./animate.js";
import { motionSettings } from "./config.js";

export function hover(
	element: HTMLElement,
	options: MotionOptions & { distance?: number } = {},
) {
	let animation: Animation | undefined;
	const set = (active: boolean) => {
		animation?.cancel();
		const { reduced, quality } = motionSettings(element, options);
		if (reduced) return;
		const offset = `0 ${-(options.distance ?? 6)}px`;
		const frames =
			quality === "low"
				? { opacity: active ? [1, 0.8] : [0.8, 1] }
				: { translate: active ? ["none", offset] : [offset, "none"] };
		animation = animate(element, frames, {
			spring: "snappy",
			...options,
			fill: active ? "forwards" : "none",
		});
	};
	const touch = (event: PointerEvent) => {
		if (event.pointerType === "touch") set(event.type === "pointerdown");
	};
	const controller = capture(element, touch, () => {}, touch);
	const { signal } = controller;
	for (const type of ["pointerenter", "pointerleave"] as const)
		element.addEventListener(
			type,
			(event) => {
				if (event.pointerType !== "touch") set(type === "pointerenter");
			},
			{ signal },
		);
	element.addEventListener(
		"focus",
		() => {
			if (element.matches(":focus-visible")) set(true);
		},
		{ signal },
	);
	element.addEventListener("blur", () => set(false), { signal });
	return () => {
		controller.abort();
		animation?.cancel();
	};
}
