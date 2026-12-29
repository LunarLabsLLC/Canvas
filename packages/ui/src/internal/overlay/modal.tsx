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
import {
	type FinalFocus,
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

const onSelf =
	(run: (event: Event) => void) =>
	({ target, currentTarget, nativeEvent }: SyntheticEvent) => {
		if (target === currentTarget) run(nativeEvent);
	};

export function ModalContent({
	overlay,
	initialFocus,
	finalFocus,
	keepMounted = false,
	id: ownId,
	style,
	render,
	...props
}: ModalContentProps & { overlay: Overlay<OverlayReason> }) {
	const dialog = useRef<HTMLDialogElement>(null);
	const backdrop = useRef<HTMLDivElement>(null);
	const trail = useRef<ReturnType<typeof focusTrail>>([]);
	const { open, ids } = overlay;
	const mounted = usePresence(open, dialog, backdrop);
	const id = usePart(overlay, "content", ownId, mounted);
	const latest = useLatest({ overlay, initialFocus, finalFocus, style });

	useInsertionEffect(() => {
		if (open) trail.current = focusTrail();
	}, [open]);

	useLayoutEffect(() => {
		const [element, dim] = [dialog.current, backdrop.current];
		if (!mounted || !element || !dim) return;
		const { initialFocus, overlay, style } = latest.current;
		const focused = focusedIn(element);
		if (!focused) trail.current = focusTrail();
		playEntrance([element, dim], () => {
			dim.showPopover();
			if (!element.open) element.showModal();
			element.style.display = `${style?.display ?? ""}`;
		});
		focusInside(element, initialFocus, overlay.opener.current, focused);
		const release = [
			lockScroll(),
			addModalHost(element),
			trackKeyboard(element),
		];
		return () => {
			const held = holdsFocus(element);
			for (const run of release) run();
			element.close();
			dim.hidePopover();
			handBackFocus(element, latest, held, trail.current);
		};
	}, [mounted, latest]);

	useLayoutEffect(() => {
		if (!open || !dialog.current) return;
		return addLayer({
			content: dialog.current,
			modal: true,
			dismiss: (...press) => latest.current.overlay.dismiss(...press),
		});
	}, [open, latest]);

	if (!mounted && !keepMounted) return null;
	const own = {
		ref: dialog,
		id,
		tabIndex: -1,
		"aria-modal": true,
		"aria-labelledby": props["aria-label"] ? undefined : ids("title"),
		"aria-describedby": ids("description"),
		"data-ending-style": open ? undefined : "",
		style: mounted ? { display: "block", ...style } : style,
		onKeyDown: ({ nativeEvent, currentTarget }: KeyboardEvent<HTMLElement>) =>
			trapTab(nativeEvent, currentTarget),
		onCancel: onSelf(dismissTop),
		onClose: onSelf((event) => {
			if (open && !dialog.current?.open)
				overlay.change(false, "close-press", event);
		}),
	};
	return (
		<>
			<div
				ref={backdrop}
				className="cv-backdrop"
				popover="manual"
				data-ending-style={open ? undefined : ""}
			/>
			{renderElement("dialog", mergeProps(own, props), render)}
		</>
	);
}
