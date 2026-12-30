import {
	type KeyboardEvent,
	type SyntheticEvent,
	useInsertionEffect,
	useLayoutEffect,
	useRef,
} from "react";
import type { PartProps } from "../../lib/props.js";
import { addLayer, dismissTop } from "../dismiss/layers.js";
import { addModalHost } from "../dismiss/modal-host.js";
import { openTextDialog } from "../focus/dialog.js";
import {
	type FinalFocus,
	firstTarget,
	focusedIn,
	focusInside,
	focusTrail,
	handBackFocus,
	holdsFocus,
	type InitialFocus,
} from "../focus/target.js";
import { trapTab } from "../focus/trap.js";
import { usePart } from "../id/parts.js";
import { trackKeyboard } from "../position/keyboard-inset.js";
import { playEntrance, usePresence } from "../presence/presence.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../render/render-element.js";
import { lockScroll } from "../scroll/lock.js";
import { useLatest } from "../state/latest.js";
import type { OverlayReason } from "./parts.js";
import type { Overlay } from "./state.js";

export type ModalContentProps = PartProps<"dialog"> & {
	initialFocus?: InitialFocus;
	finalFocus?: FinalFocus;
	keepMounted?: boolean;
	render?: RenderProp;
};

interface Owned {
	overlay: Overlay<OverlayReason>;
	modal?: boolean;
}

const onSelf =
	(run: (event: Event) => void) =>
	({ target, currentTarget, nativeEvent }: SyntheticEvent) => {
		if (target === currentTarget) run(nativeEvent);
	};

export function ModalContent({
	overlay,
	modal = true,
	initialFocus,
	finalFocus,
	keepMounted = false,
	id: ownId,
	style,
	render,
	...props
}: ModalContentProps & Owned) {
	const dialog = useRef<HTMLDialogElement>(null);
	const backdrop = useRef<HTMLDivElement>(null);
	const trail = useRef<ReturnType<typeof focusTrail>>([]);
	const { open, ids } = overlay;
	const mounted = usePresence(open, dialog, backdrop);
	const id = usePart(overlay, "content", ownId, mounted);
	const ready = mounted && !!ids("content");
	const latest = useLatest({ overlay, initialFocus, finalFocus, style });

	useInsertionEffect(() => {
		if (open) trail.current = focusTrail();
	}, [open]);

	useLayoutEffect(() => {
		const [element, dim] = [dialog.current, backdrop.current];
		if (!ready || !element) return;
		const { initialFocus = "auto", overlay, style } = latest.current;
		const focused = focusedIn(element);
		const first =
			modal &&
			!focused &&
			initialFocus === "auto" &&
			firstTarget(element, overlay.opener.current);
		const field =
			first instanceof HTMLTextAreaElement ||
			(first instanceof HTMLInputElement && first.selectionStart !== null)
				? first
				: null;
		playEntrance(dim ? [element, dim] : [element], () => {
			dim?.showPopover();
			if (!modal) element.showPopover();
			else if (field) openTextDialog(element, field);
			else if (!element.open) element.showModal();
			element.style.display = `${style?.display ?? ""}`;
		});
		if (!field)
			focusInside(element, initialFocus, overlay.opener.current, focused);
		const release = [trackKeyboard(element)];
		if (modal) release.push(lockScroll(), addModalHost(element));
		return () => {
			const held = holdsFocus(element);
			for (const run of release) run();
			if (modal) element.close();
			else element.hidePopover();
			dim?.hidePopover();
			handBackFocus(element, latest, held, trail.current);
		};
	}, [ready, modal, latest]);

	useLayoutEffect(() => {
		if (!open || !dialog.current) return;
		return addLayer({
			content: dialog.current,
			trigger: modal ? null : latest.current.overlay.trigger.current,
			modal,
			dismiss: (...press) => latest.current.overlay.dismiss(...press),
		});
	}, [open, modal, latest]);

	if (!mounted && !keepMounted) return null;
	const own = {
		ref: dialog,
		id,
		tabIndex: -1,
		popover: modal ? undefined : "manual",
		"aria-modal": modal || undefined,
		"aria-labelledby": props["aria-label"] ? undefined : ids("title"),
		"aria-describedby": ids("description"),
		"data-ending-style": open ? undefined : "",
		style: mounted ? { display: "block", ...style } : style,
		onKeyDown: ({ nativeEvent, currentTarget }: KeyboardEvent<HTMLElement>) => {
			if (modal) trapTab(nativeEvent, currentTarget);
		},
		onCancel: onSelf(dismissTop),
		onClose: onSelf((event) => {
			if (modal && open && !dialog.current?.open)
				overlay.change(false, "close-press", event);
		}),
	};
	return (
		<>
			{modal && (
				<div
					ref={backdrop}
					className="cv-backdrop"
					popover="manual"
					data-ending-style={open ? undefined : ""}
				/>
			)}
			{renderElement("dialog", mergeProps(own, props), render)}
		</>
	);
}
