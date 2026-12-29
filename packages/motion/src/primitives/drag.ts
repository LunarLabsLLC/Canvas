import { duration } from "../../../tokens/src/scale/motion.js";
import { capture } from "../internal/pointer.js";
import { animate } from "./animate.js";
import { type MotionConfig, motionSettings } from "./config.js";

export function drag(
	element: HTMLElement,
	options: MotionConfig & {
		axis?: "x" | "y";
		momentum?: number;
		limit?: number;
	} = {},
) {
	const { style } = element;
	const { translate, touchAction } = style;
	const limit = options.limit ?? Infinity;
	const clamp = (value: number) => Math.max(-limit, Math.min(limit, value));
	let x = 0,
		y = 0,
		vx = 0,
		vy = 0;
	let last: PointerEvent;
	let animation: Animation | undefined;
	function place(dx: number, dy: number) {
		x = clamp(x + (options.axis === "y" ? 0 : dx));
		y = clamp(y + (options.axis === "x" ? 0 : dy));
		style.translate = `${x}px ${y}px`;
	}
	style.touchAction =
		options.axis === "x" ? "pan-y" : options.axis === "y" ? "pan-x" : "none";
	const controller = capture(
		element,
		(event) => {
			if (animation?.playState === "running") {
				const [px, py] = getComputedStyle(element)
					.translate.split(" ")
					.map(parseFloat);
				animation.cancel();
				x = px || 0;
				y = py || 0;
				place(0, 0);
			}
			last = event;
			vx = vy = 0;
		},
		(event) => {
			const dt = Math.max(1, event.timeStamp - last.timeStamp);
			const dx = event.clientX - last.clientX,
				dy = event.clientY - last.clientY;
			vx = dx / dt;
			vy = dy / dt;
			place(dx, dy);
			last = event;
		},
		(event) => {
			const { reduced, quality } = motionSettings(element, options);
			if (
				event.type !== "pointerup" ||
				reduced ||
				quality === "low" ||
				event.timeStamp - last.timeStamp > duration.instant
			)
				return;
			const start = style.translate;
			const travel = (options.momentum ?? 1) * duration.fast;
			place(vx * travel, vy * travel);
			animation = animate(
				element,
				{ translate: [start, style.translate] },
				{ ...options, duration: duration.slow },
			);
		},
	);
	element.addEventListener(
		"keydown",
		(event) => {
			const directions: Record<string, [number, number]> = {
				ArrowLeft: [-8, 0],
				ArrowRight: [8, 0],
				ArrowUp: [0, -8],
				ArrowDown: [0, 8],
			};
			const delta = directions[event.key];
			if (
				!delta ||
				(options.axis === "x" && !delta[0]) ||
				(options.axis === "y" && !delta[1])
			)
				return;
			event.preventDefault();
			animation?.cancel();
			place(...delta);
		},
		{ signal: controller.signal },
	);
	return () => {
		controller.abort();
		animation?.cancel();
		Object.assign(style, { translate, touchAction });
	};
}
