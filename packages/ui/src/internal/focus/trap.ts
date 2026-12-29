import { tabbables } from "./tabbable.js";

export function trapTab(event: KeyboardEvent, root: HTMLElement) {
	const target = event.target as Element;
	if (
		event.key !== "Tab" ||
		event.defaultPrevented ||
		target.closest("dialog") !== root
	)
		return;
	const stops = tabbables(root);
	const [first = root, last = first] = [stops[0], stops.at(-1)];
	const [edge, wrapped] = event.shiftKey ? [first, last] : [last, first];
	const active = document.activeElement;
	if (active !== edge && !(event.shiftKey && active === root)) return;
	event.preventDefault();
	wrapped.focus();
}
