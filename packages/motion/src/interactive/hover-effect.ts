import { onHover } from "../internal/pointer.js";
import { animate, type MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";

export function hoverEffect(element: HTMLElement, options: MotionOptions = {}) {
	const line = element.ownerDocument.createElement("span");
	const { position } = element.style;
	if (
		element.ownerDocument.defaultView?.getComputedStyle(element).position ===
		"static"
	)
		element.style.position = "relative";
	line.setAttribute("aria-hidden", "true");
	Object.assign(line.style, {
		position: "absolute",
		insetInline: "0",
		bottom: "0",
		height: "2px",
		background: "currentColor",
		transform: "scaleX(0)",
		pointerEvents: "none",
	});
	element.append(line);
	let animation: Animation | undefined;
	const stop = onHover(element, (active) => {
		const { quality, reduced } = motionSettings(element, options);
		animation?.cancel();
		line.style.transformOrigin = active ? "left" : "right";
		line.style.transform = active ? "scaleX(1)" : "scaleX(0)";
		if (!reduced && quality !== "low")
			animation = animate(
				line,
				{
					transform: [active ? "scaleX(0)" : "scaleX(1)", line.style.transform],
				},
				options,
			);
	});
	return () => {
		stop();
		animation?.cancel();
		line.remove();
		element.style.position = position;
	};
}
