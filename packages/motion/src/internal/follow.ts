import {
	type MotionConfig,
	motionSettings,
	observeMotion,
} from "../primitives/config.js";

interface Point {
	x: number;
	y: number;
	width: number;
	height: number;
}

export function follow(
	element: HTMLElement,
	options: MotionConfig,
	draw: (point: Point | null) => void,
) {
	const view = element.ownerDocument.defaultView;
	if (!view) return () => {};
	const controller = new AbortController();
	const { signal } = controller;
	let bounds: DOMRect | undefined,
		frame = 0,
		last = 0,
		active = false;
	let x = 0,
		y = 0,
		targetX = 0,
		targetY = 0;
	let fps = 60;
	const reset = () => {
		view.cancelAnimationFrame(frame);
		frame = last = x = y = 0;
		bounds = undefined;
		draw(null);
	};
	const stop = observeMotion(element, options, (visible, reduced) => {
		active = visible && !reduced;
		fps = motionSettings(element, options).fps;
		if (!active) reset();
	});
	const tick = (time: number) => {
		if (!bounds) return;
		frame = 0;
		const dt = time - last;
		if (dt >= 1000 / fps - 1) {
			last = time;
			const weight = 1 - Math.exp(-Math.min(dt, 48) / 48);
			x += (targetX - x) * weight;
			y += (targetY - y) * weight;
			draw({ x, y, width: bounds.width, height: bounds.height });
			if (Math.abs(x - targetX) + Math.abs(y - targetY) < 0.002) return;
		}
		frame = view.requestAnimationFrame(tick);
	};
	const move = (event: PointerEvent) => {
		if (!active || event.pointerType === "touch") {
			reset();
			return;
		}
		bounds ??= element.getBoundingClientRect();
		if (!bounds.width || !bounds.height) return;
		targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
		targetY = (event.clientY - bounds.top) / bounds.height - 0.5;
		if (!frame) frame = view.requestAnimationFrame(tick);
	};
	for (const type of ["pointerenter", "pointermove", "pointerdown"] as const)
		element.addEventListener(type, move, { signal });
	for (const type of ["pointerleave", "pointercancel"] as const)
		element.addEventListener(type, reset, { signal });
	view.addEventListener("resize", reset, { signal });
	view.addEventListener("scroll", reset, { signal, capture: true });
	return () => {
		controller.abort();
		stop();
		reset();
	};
}

export function overlay(element: HTMLElement) {
	const { style } = element;
	const { position, overflow } = style;
	if (
		element.ownerDocument.defaultView?.getComputedStyle(element).position ===
		"static"
	)
		style.position = "relative";
	style.overflow = "clip";
	const layer = element.ownerDocument.createElement("span");
	layer.setAttribute("aria-hidden", "true");
	Object.assign(layer.style, {
		position: "absolute",
		left: "50%",
		top: "50%",
		pointerEvents: "none",
		borderRadius: "50%",
		opacity: "0",
		translate: "-50% -50%",
	});
	element.append(layer);
	return {
		layer,
		remove() {
			layer.remove();
			Object.assign(style, { position, overflow });
		},
	};
}
