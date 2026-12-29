import { type RefObject, useRef } from "react";
import type { DismissReason } from "../dismiss/layers.js";
import { type Parts, useParts } from "../id/parts.js";
import { type ChangeHandler, useControlled } from "../state/change.js";

export interface OverlayOptions<Reason extends string> {
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: ChangeHandler<boolean, Reason>;
	dismissible?: boolean;
	closeOnOutsidePress?: boolean;
}

export interface Overlay<Reason extends string = string> extends Parts {
	open: boolean;
	trigger: RefObject<HTMLElement | null>;
	opener: RefObject<Event | undefined>;
	change(
		open: boolean,
		reason: Reason | DismissReason,
		event?: Event,
		returnValue?: string,
	): boolean;
	dismiss(reason: DismissReason, event: Event): void;
}

export function useOverlay<Reason extends string>({
	open: controlled,
	defaultOpen = false,
	onOpenChange,
	dismissible = true,
	closeOnOutsidePress = true,
}: OverlayOptions<Reason | DismissReason>): Overlay<Reason> {
	const parts = useParts();
	const trigger = useRef<HTMLElement>(null);
	const opener = useRef<Event>(undefined);
	const [open, set] = useControlled(controlled, defaultOpen, onOpenChange);
	const change: Overlay<Reason>["change"] = (next, reason, event, value) => {
		opener.current = next ? event : undefined;
		return set(next, reason, event, value);
	};
	return {
		...parts,
		open,
		trigger,
		opener,
		change,
		dismiss: (reason, event) => {
			if (dismissible && (closeOnOutsidePress || reason === "escape-key"))
				change(false, reason, event);
		},
	};
}
