import {
	type MotionConfig,
	motionSettings,
	observeMotion,
} from "../primitives/config.js";

export const graphemes = (text: string) =>
	Array.from(
		new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
		(part) => part.segment,
	);

export function textLayer(element: HTMLElement, finalText?: string) {
	const doc = element.ownerDocument;
	const original = Array.from(element.childNodes);
	const label = doc.createElement("span");
	const visual = doc.createElement("span");
	const { position, display } = element.style;
	const layout = doc.defaultView?.getComputedStyle(element);
	const inline = layout?.display === "inline";
	if (layout?.position === "static") element.style.position = "relative";
	if (inline) element.style.display = "inline-block";
	label.style.opacity = "0";
	visual.setAttribute("aria-hidden", "true");
	Object.assign(visual.style, {
		position: "absolute",
		inset: "0",
		insetInline: "-0.5px",
		pointerEvents: "none",
		userSelect: "none",
	});
	if (finalText !== undefined) label.textContent = finalText;
	else label.append(...original);
	element.replaceChildren(label, visual);
	return {
		visual,
		label,
		restore() {
			if (label.parentNode !== element) return;
			element.replaceChildren(...original);
			Object.assign(element.style, { position, display });
		},
	};
}

export function sequence(
	element: HTMLElement,
	options: MotionConfig,
	duration: number,
	draw: (progress: number) => void,
) {
	const view = element.ownerDocument.defaultView;
	const { fps, reduced } = motionSettings(element, options);
	if (!view || reduced || duration <= 0) {
		draw(1);
		return () => {};
	}
	let elapsed = 0,
		previous: number | undefined,
		frame = 0,
		painted = 0;
	let done = false;
	const tick = (time: number) => {
		elapsed += time - (previous ?? time);
		previous = time;
		if (elapsed >= duration) {
			done = true;
			draw(1);
			stop();
			return;
		}
		if (elapsed - painted >= 1000 / fps - 1) {
			draw(elapsed / duration);
			painted = elapsed;
		}
		frame = view.requestAnimationFrame(tick);
	};
	draw(0);
	const stop = observeMotion(element, options, (visible, reduce) => {
		view.cancelAnimationFrame(frame);
		previous = undefined;
		if (reduce && !done) {
			done = true;
			draw(1);
			queueMicrotask(() => stop());
		} else if (visible && !done) frame = view.requestAnimationFrame(tick);
	});
	return () => {
		view.cancelAnimationFrame(frame);
		stop();
	};
}
