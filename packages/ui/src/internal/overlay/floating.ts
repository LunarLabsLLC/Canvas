import { type CSSProperties, type RefObject, useLayoutEffect } from "react";
import { addLayer } from "../dismiss/layers.js";
import { rememberTrigger } from "../focus/target.js";
import { anchorTo } from "../position/anchor.js";
import type { PlacementProps } from "../position/compute.js";
import { playEntrance, usePresence } from "../presence/presence.js";
import { useLatest } from "../state/latest.js";
import type { Overlay } from "./state.js";

export const floating: CSSProperties = {
	position: "fixed",
	inset: "auto",
	margin: 0,
	width: "max-content",
};

export function useFloating(
	overlay: Pick<Overlay, "open" | "trigger" | "dismiss">,
	popup: RefObject<HTMLElement | null>,
	placement: PlacementProps,
) {
	const { open, trigger } = overlay;
	const mounted = usePresence(open, popup);
	const latest = useLatest(overlay);
	const placed = useLatest(placement);

	useLayoutEffect(() => {
		const [anchor, element] = [trigger.current, popup.current];
		if (!mounted || !anchor || !element) return;
		rememberTrigger(element, anchor);
		let release = () => {};
		playEntrance([element], () => {
			element.showPopover();
			release = anchorTo(anchor, element, placed);
		});
		return () => {
			release();
			element.hidePopover();
		};
	}, [mounted, trigger, popup, placed]);

	useLayoutEffect(() => {
		if (!open || !popup.current) return;
		return addLayer({
			content: popup.current,
			trigger: trigger.current,
			dismiss: (...press) => latest.current.dismiss(...press),
		});
	}, [open, trigger, popup, latest]);

	return mounted;
}
