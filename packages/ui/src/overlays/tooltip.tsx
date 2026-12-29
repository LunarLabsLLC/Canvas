"use client";

import {
	type ReactElement,
	type ReactNode,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import type { DismissReason } from "../internal/dismiss/layers.js";
import { byKeyboard, watchModality } from "../internal/focus/modality.js";
import { usePart } from "../internal/id/parts.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import type { PlacementProps } from "../internal/position/compute.js";
import {
	mergeProps,
	renderElement,
} from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { cx, type PartProps } from "../lib/props.js";

type TooltipReason =
	| DismissReason
	| "trigger-hover"
	| "trigger-focus"
	| "trigger-press"
	| "focus-out";

export type TooltipProps = Omit<PartProps<"div">, "children" | "content"> &
	PlacementProps & {
		content: ReactNode;
		children: ReactElement;
		open?: boolean;
		defaultOpen?: boolean;
		onOpenChange?: ChangeHandler<boolean, TooltipReason>;
		delay?: number;
		closeDelay?: number;
		disabled?: boolean;
		type?: "label" | "description";
	};

const warmth = 400;
let warmUntil = Number.NEGATIVE_INFINITY;

const isUnnamed = (element: HTMLElement) =>
	!element.textContent?.trim() &&
	!element.matches("[aria-label], [aria-labelledby], [title]") &&
	!element.querySelector("[aria-label], [alt]:not([alt='']), title");

export function Tooltip({
	content,
	children,
	open: controlled,
	defaultOpen = false,
	onOpenChange,
	delay = 600,
	closeDelay = 0,
	disabled = false,
	type,
	side = "top",
	align,
	sideOffset = 6,
	alignOffset,
	collisionPadding,
	id: ownId,
	className,
	style,
	...props
}: TooltipProps) {
	const [wanted, change] = useControlled(controlled, defaultOpen, onOpenChange);
	const open = wanted && !disabled;
	const trigger = useRef<HTMLElement>(null);
	const popup = useRef<HTMLDivElement>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [instant, setInstant] = useState(false);
	const [unnamed, setUnnamed] = useState(false);
	const latest = useLatest(change);
	const labels = type ? type === "label" : unnamed;

	const turn = (
		next: boolean,
		reason: TooltipReason,
		event: Event,
		wait = 0,
	) => {
		clearTimeout(timer.current);
		const run = () => latest.current(next, reason, event);
		if (wait > 0) timer.current = setTimeout(run, wait);
		else run();
	};
	const show = (reason: TooltipReason, event: Event, wait = 0) => {
		if (disabled) return;
		const warm = performance.now() < warmUntil;
		setInstant(warm);
		turn(true, reason, event, warm ? 0 : wait);
	};
	const leave = ({ nativeEvent }: React.PointerEvent) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(
			() => latest.current(false, "trigger-hover", nativeEvent),
			closeDelay,
		);
	};

	useEffect(() => {
		watchModality();
		if (trigger.current) setUnnamed(isUnnamed(trigger.current));
		return () => clearTimeout(timer.current);
	}, []);

	useLayoutEffect(() => {
		if (!open) return;
		warmUntil = Number.POSITIVE_INFINITY;
		return () => {
			warmUntil = performance.now() + warmth;
		};
	}, [open]);

	const mounted = useFloating(
		{ open, trigger, dismiss: (reason, event) => turn(false, reason, event) },
		popup,
		{ side, align, sideOffset, alignOffset, collisionPadding },
	);
	const id = usePart(null, "content", ownId);
	const own = {
		ref: trigger,
		"aria-label": labels && typeof content === "string" ? content : undefined,
		"aria-labelledby":
			labels && typeof content !== "string" && open ? id : undefined,
		"aria-describedby": !labels && open ? id : undefined,
		onPointerEnter: ({ pointerType, nativeEvent }: React.PointerEvent) => {
			if (pointerType !== "touch") show("trigger-hover", nativeEvent, delay);
		},
		onPointerLeave: leave,
		onPointerDown: ({ nativeEvent }: React.PointerEvent) =>
			turn(false, "trigger-press", nativeEvent),
		onClick: ({ nativeEvent }: React.MouseEvent) =>
			turn(false, "trigger-press", nativeEvent),
		onFocus: ({ nativeEvent }: React.FocusEvent) => {
			if (byKeyboard()) show("trigger-focus", nativeEvent);
		},
		onBlur: ({ nativeEvent }: React.FocusEvent) =>
			turn(false, "focus-out", nativeEvent),
	};
	const tooltip = {
		ref: popup,
		id,
		role: "tooltip",
		popover: "manual",
		className: cx("cv-tooltip", className),
		"data-instant": instant ? "" : undefined,
		"data-ending-style": open ? undefined : "",
		style: { ...floating, ...style },
		onPointerEnter: () => clearTimeout(timer.current),
		onPointerLeave: leave,
		children: content,
	};
	return (
		<>
			{renderElement("button", own, children)}
			{mounted && renderElement("div", mergeProps(tooltip, props))}
		</>
	);
}
