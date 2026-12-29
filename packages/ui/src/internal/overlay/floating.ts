import { type CSSProperties, type RefObject, useLayoutEffect } from "react";
import { addLayer } from "../dismiss/layers.js";
import { rememberTrigger } from "../focus/target.js";
import { anchorTo, type Spot } from "../position/anchor.js";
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
	spot?: Spot,
) {
	const { open, trigger } = overlay;
	const mounted = usePresence(open, popup);
	const latest = useLatest(overlay);
	const placed = useLatest(placement);

	useLayoutEffect(() => {
		const [anchor, element] = [spot?.area ?? trigger.current, popup.current];
		if (!mounted || !anchor || !element) return;
		rememberTrigger(element, trigger.current ?? anchor);
		let release = () => {};
		playEntrance([element], () => {
			element.showPopover();
			release = anchorTo(anchor, element, placed, spot);
		});
		return () => {
			release();
			element.hidePopover();
		};
	}, [mounted, trigger, popup, placed, spot]);

	useLayoutEffect(() => {
		if (!open || !popup.current) return;
		return addLayer({
			content: popup.current,
			trigger: spot ? null : trigger.current,
			dismiss: (...press) => latest.current.dismiss(...press),
		});
	}, [open, trigger, popup, latest, spot]);

	return mounted;
}
