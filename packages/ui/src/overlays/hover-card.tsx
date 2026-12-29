"use client";

import {
	createContext,
	type FocusEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactNode,
	type RefObject,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";
import type { DismissReason } from "../internal/dismiss/layers.js";
import { byKeyboard, watchModality } from "../internal/focus/modality.js";
import { handBackFocus } from "../internal/focus/target.js";
import { usePart } from "../internal/id/parts.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import { type Overlay, useOverlay } from "../internal/overlay/state.js";
import { headsTo } from "../internal/pointer/corridor.js";
import { useIntent } from "../internal/pointer/intent.js";
import type { PlacementProps } from "../internal/position/compute.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import type { ChangeHandler } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

type HoverCardReason =
	| DismissReason
	| "trigger-hover"
	| "trigger-focus"
	| "trigger-press"
	| "focus-out";

type Intent = ReturnType<typeof useIntent<HoverCardReason>>;

interface HoverCardState {
	overlay: Overlay<HoverCardReason>;
	popup: RefObject<HTMLDivElement | null>;
	delay: number;
	now: Intent["now"];
	later: Intent["later"];
	shared: {
		onPointerLeave(event: PointerEvent): void;
		onBlur(event: FocusEvent): void;
	};
	cancel(): void;
}

const HoverCardScope = createContext<HoverCardState | null>(null);
const useHoverCard = () => useScope(HoverCardScope, "HoverCard");

export interface HoverCardProps {
	children?: ReactNode;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: ChangeHandler<boolean, HoverCardReason>;
	delay?: number;
	closeDelay?: number;
}
export type HoverCardTriggerProps = PartProps<"a"> & { render?: RenderProp };
export type HoverCardContentProps = PartProps<"div"> &
	PlacementProps & { render?: RenderProp };

export function HoverCard({
	children,
	delay = 500,
	closeDelay = 200,
	...options
}: HoverCardProps) {
	const overlay = useOverlay<HoverCardReason>(options);
	const popup = useRef<HTMLDivElement>(null);
	const { cancel, now, later } = useIntent(overlay.change);
	const { trigger } = overlay;
	useEffect(watchModality, []);

	const shared = {
		onPointerLeave: ({
			currentTarget,
			clientX,
			clientY,
			nativeEvent,
		}: PointerEvent) => {
			const active = document.activeElement;
			const focused = byKeyboard() && active === trigger.current;
			if (focused || popup.current?.contains(active)) return;
			const to =
				currentTarget === trigger.current ? popup.current : trigger.current;
			const from = { x: clientX, y: clientY };
			later(
				false,
				"trigger-hover",
				nativeEvent,
				closeDelay,
				({ clientX: x, clientY: y }) =>
					!!to && headsTo(to.getBoundingClientRect(), from, { x, y }),
			);
		},
		onBlur: ({ relatedTarget, nativeEvent }: FocusEvent) => {
			const parts = [trigger.current, popup.current];
			if (!parts.some((part) => part?.contains(relatedTarget)))
				now(false, "focus-out", nativeEvent);
		},
	};
	return (
		<HoverCardScope
			value={{ overlay, popup, delay, cancel, now, later, shared }}
		>
			{children}
		</HoverCardScope>
	);
}

export function HoverCardTrigger({ render, ...props }: HoverCardTriggerProps) {
	const { overlay, delay, now, later, shared } = useHoverCard();
	const { open, trigger, ids } = overlay;
	const press = ({ nativeEvent }: MouseEvent) =>
		now(false, "trigger-press", nativeEvent);
	const own = {
		ref: trigger,
		"aria-describedby": open ? ids("content") : undefined,
		onPointerEnter: ({ pointerType, nativeEvent }: PointerEvent) => {
			if (pointerType !== "touch")
				later(true, "trigger-hover", nativeEvent, delay);
		},
		onPointerDown: press,
		onClick: press,
		onFocus: ({ nativeEvent }: FocusEvent) => {
			if (byKeyboard()) later(true, "trigger-focus", nativeEvent, delay);
		},
		...shared,
	};
	return renderElement("a", mergeProps(own, props), render);
}

export function HoverCardContent({
	side,
	align,
	sideOffset = 6,
	alignOffset,
	collisionPadding,
	id: ownId,
	className,
	style,
	render,
	...props
}: HoverCardContentProps) {
	const { overlay, popup, cancel, shared } = useHoverCard();
	const { open } = overlay;
	const mounted = useFloating(overlay, popup, {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
	});
	const id = usePart(overlay, "content", ownId, mounted);
	const latest = useLatest({ overlay });

	useLayoutEffect(() => {
		const element = popup.current;
		if (open && element)
			return () => {
				if (element.contains(document.activeElement))
					handBackFocus(element, latest);
			};
	}, [open, popup, latest]);

	if (!mounted) return null;
	const own = {
		ref: popup,
		id,
		popover: "manual",
		className: cx("cv-popover", className),
		"data-ending-style": open ? undefined : "",
		style: { ...floating, ...style },
		onPointerEnter: cancel,
		...shared,
	};
	return renderElement("div", mergeProps(own, props), render);
}
