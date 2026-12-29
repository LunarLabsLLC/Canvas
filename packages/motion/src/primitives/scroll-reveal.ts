import { duration } from "../../../tokens/src/scale/motion.js";
import { animate, type MotionOptions } from "./animate.js";
import { motionSettings, observeMotion } from "./config.js";

export function scrollReveal(
	element: HTMLElement,
	options: MotionOptions & { distance?: number } = {},
) {
	const doc = element.ownerDocument;
	const view = doc.defaultView;
	const { quality, reduced } = motionSettings(element, options);
	if (reduced || !view) return () => {};
	const travel = quality === "low" ? "none" : `0 ${options.distance ?? 24}px`;
	if (
		view.CSS?.supports("animation-timeline", "view()") &&
		view.CSS.supports("animation-range", "entry 0% cover 30%")
	) {
		const sheet = doc.createElement("style");
		sheet.textContent =
			"@keyframes cv-scroll-reveal {from {opacity:0;translate:var(--cv-reveal-distance)} to {opacity:1;translate:none}}";
		doc.head.append(sheet);
		const style = element.style;
		const previous = [
			style.animation,
			style.animationTimeline,
			style.animationRange,
			style.getPropertyValue("--cv-reveal-distance"),
		] as const;
		style.setProperty("--cv-reveal-distance", travel);
		style.animation = "cv-scroll-reveal linear both";
		style.animationTimeline = "view()";
		style.animationRange = "entry 0% cover 30%";
		const stop = observeMotion(element, options, (visible, reduce) => {
			style.animationName = reduce ? "none" : "cv-scroll-reveal";
			style.animationPlayState = visible ? "running" : "paused";
		});
		return () => {
			stop();
			sheet.remove();
			[style.animation, style.animationTimeline, style.animationRange] =
				previous;
			style.setProperty("--cv-reveal-distance", previous[3]);
		};
	}
	let animation: Animation | undefined;
	const observer =
		view.IntersectionObserver &&
		new view.IntersectionObserver((entries) => {
			if (!entries.some((entry) => entry.isIntersecting)) return;
			observer.disconnect();
			animation = animate(
				element,
				{ opacity: [0, 1], translate: [travel, "none"] },
				{ duration: duration.slower, ...options },
			);
		});
	observer?.observe(element);
	return () => {
		observer?.disconnect();
		animation?.cancel();
	};
}
