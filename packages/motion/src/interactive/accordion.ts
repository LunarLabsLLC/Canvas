import { transitions } from "../internal/transitions.js";
import { animate, type MotionOptions } from "../primitives/animate.js";
import { motionSettings } from "../primitives/config.js";

export function accordion(
	details: HTMLDetailsElement,
	options: MotionOptions = {},
) {
	const css = details.ownerDocument.defaultView?.CSS;
	if (
		css?.supports("interpolate-size", "allow-keywords") &&
		css.supports("selector(details::details-content)") &&
		css.supports("transition-behavior", "allow-discrete")
	) {
		return transitions(
			details,
			options,
			(scope, time, simple) => `
   ${scope}::details-content{interpolate-size:allow-keywords;overflow:clip;height:0;opacity:0;transition:opacity ${time},content-visibility ${time} allow-discrete${simple ? "" : `,height ${time}`}}
   ${scope}[open]::details-content{height:auto;opacity:1}`,
		);
	}
	const trigger = details.querySelector("summary");
	const panel = trigger?.nextElementSibling;
	if (!trigger || !panel) return () => {};
	let animation: Animation | undefined;
	let expanded = details.open;
	const toggle = (event: MouseEvent) => {
		if (
			event.defaultPrevented ||
			(event.target instanceof Element &&
				event.target.closest("a,button,input"))
		)
			return;
		event.preventDefault();
		expanded = !(animation?.playState === "running" ? expanded : details.open);
		const before = details.open ? panel.getBoundingClientRect().height : 0;
		animation?.cancel();
		const { quality, reduced } = motionSettings(details, options);
		if (reduced || quality === "low" || !panel.animate) {
			details.open = expanded;
			return;
		}
		details.open = true;
		const after = expanded ? panel.scrollHeight : 0;
		animation = animate(
			panel,
			{ height: [`${before}px`, `${after}px`], overflow: ["hidden", "hidden"] },
			options,
		);
		const current = animation;
		animation?.finished.then(
			() => {
				if (current === animation) details.open = expanded;
			},
			() => {},
		);
	};
	trigger.addEventListener("click", toggle);
	return () => {
		trigger.removeEventListener("click", toggle);
		if (animation?.playState === "running") details.open = expanded;
		animation?.cancel();
	};
}
