import type { RefObject } from "react";
import { tabbables } from "./tabbable.js";

type FocusElement =
	(string & {}) | HTMLElement | (() => HTMLElement | null | undefined);
export type InitialFocus = "auto" | "content" | "none" | FocusElement;
export type FinalFocus = "trigger" | "none" | FocusElement;

const resolve = (target: FocusElement, root: ParentNode) => {
	if (typeof target === "function") return target();
	return typeof target === "string"
		? root.querySelector<HTMLElement>(target)
		: target;
};

export const focusedIn = (root: HTMLElement) =>
	root.contains(document.activeElement)
		? (document.activeElement as HTMLElement)
		: undefined;

export function firstTarget(root: HTMLElement, opener?: Event) {
	return (opener as PointerEvent | undefined)?.pointerType === "touch"
		? root
		: tabbables(root)[0];
}

export function focusInside(
	root: HTMLElement,
	target: InitialFocus = "auto",
	opener?: Event,
	focused = focusedIn(root),
) {
	if (target === "none") return;
	const element =
		target === "auto"
			? (focused ?? firstTarget(root, opener))
			: target !== "content" && resolve(target, root);
	(element || root).focus({ preventScroll: true });
}

export function holdsFocus(root: HTMLElement) {
	const active = document.activeElement;
	return !active || active === document.body || root.contains(active);
}

const triggers = new WeakMap<Element, HTMLElement>();

export const rememberTrigger = (popup: Element, trigger: HTMLElement) =>
	triggers.set(popup, trigger);

export function focusTrail() {
	const active = document.activeElement;
	const popup = active?.closest("[popover]");
	return [active, popup && triggers.get(popup)];
}

export function handBackFocus(
	popup: HTMLElement,
	state: RefObject<{
		overlay: { open: boolean; trigger: RefObject<HTMLElement | null> };
		finalFocus?: FinalFocus;
	}>,
	held = holdsFocus(popup),
	trail: (Element | null | undefined)[] = [],
) {
	const landed = document.activeElement;
	queueMicrotask(() => {
		const { overlay, finalFocus = "trigger" } = state.current;
		const moved = document.activeElement !== landed && !holdsFocus(popup);
		const reopened = overlay.open && popup.isConnected;
		if (!held || moved || reopened || finalFocus === "none") return;
		const target =
			finalFocus === "trigger"
				? [overlay.trigger.current, ...trail].find(
						(element) => element?.isConnected,
					)
				: resolve(finalFocus, document);
		(target as HTMLElement | null | undefined)?.focus({ preventScroll: true });
	});
}
