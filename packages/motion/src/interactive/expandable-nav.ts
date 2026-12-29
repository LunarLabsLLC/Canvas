import { transitions } from "../internal/transitions.js";
import type { MotionConfig } from "../primitives/config.js";

export function expandableNav(
	nav: HTMLElement,
	options: MotionConfig & { duration?: number } = {},
) {
	return transitions(nav, options, (scope, time, simple) => {
		const panel = `${scope} [popover]`;
		const open = simple ? "none" : "inset(-32px)";
		const closed = `opacity:0;clip-path:${simple ? "none" : "inset(0 0 100%)"};scale:none`;
		return `${panel}{transition:opacity ${time},clip-path ${time};clip-path:${open};scale:none}
  ${panel}:is([data-starting-style],[data-ending-style]){${closed}}
  @starting-style{${panel}:popover-open{${closed}}}`;
	});
}
