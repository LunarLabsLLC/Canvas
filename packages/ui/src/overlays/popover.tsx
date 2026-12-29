"use client";

import { createContext, useLayoutEffect, useRef } from "react";
import {
	type FinalFocus,
	focusInside,
	handBackFocus,
	type InitialFocus,
} from "../internal/focus/target.js";
import { usePart } from "../internal/id/parts.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import {
	type ButtonPartProps,
	type DescriptionPartProps,
	OverlayClose,
	OverlayDescription,
	type OverlayProps,
	type OverlayReason,
	OverlayTitle,
	OverlayTrigger,
	type TitlePartProps,
} from "../internal/overlay/parts.js";
import { type Overlay, useOverlay } from "../internal/overlay/state.js";
import type { PlacementProps } from "../internal/position/compute.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

const PopoverScope = createContext<Overlay<OverlayReason> | null>(null);
const usePopover = () => useScope(PopoverScope, "Popover");

export type PopoverProps = OverlayProps;
export type PopoverTriggerProps = ButtonPartProps;
export type PopoverCloseProps = ButtonPartProps;
export type PopoverTitleProps = TitlePartProps;
export type PopoverDescriptionProps = DescriptionPartProps;
export type PopoverContentProps = PartProps<"div"> &
	PlacementProps & {
		initialFocus?: InitialFocus;
		finalFocus?: FinalFocus;
		keepMounted?: boolean;
		render?: RenderProp;
	};

export function Popover({ children, ...options }: PopoverProps) {
	return <PopoverScope value={useOverlay(options)}>{children}</PopoverScope>;
}

export function PopoverTrigger(props: PopoverTriggerProps) {
	return <OverlayTrigger overlay={usePopover()} {...props} />;
}

export function PopoverClose(props: PopoverCloseProps) {
	return <OverlayClose overlay={usePopover()} {...props} />;
}

export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
	return (
		<OverlayTitle
			overlay={usePopover()}
			className={cx("cv-popover-title", className)}
			{...props}
		/>
	);
}

export function PopoverDescription({
	className,
	...props
}: PopoverDescriptionProps) {
	return (
		<OverlayDescription
			overlay={usePopover()}
			className={cx("cv-popover-description", className)}
			{...props}
		/>
	);
}

export function PopoverContent({
	side,
	align,
	sideOffset = 6,
	alignOffset,
	collisionPadding,
	initialFocus,
	finalFocus,
	keepMounted = false,
	id: ownId,
	className,
	style,
	render,
	...props
}: PopoverContentProps) {
	const overlay = usePopover();
	const { open, ids } = overlay;
	const popup = useRef<HTMLDivElement>(null);
	const mounted = useFloating(overlay, popup, {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
	});
	const id = usePart(overlay, "content", ownId, mounted);
	const latest = useLatest({ overlay, initialFocus, finalFocus, style });

	useLayoutEffect(() => {
		const element = popup.current;
		if (!open || !element) return;
		const { overlay, initialFocus, style } = latest.current;
		focusInside(element, initialFocus, overlay.opener.current);
		element.style.display = `${style?.display ?? ""}`;
		const onFocusIn = (event: FocusEvent) => {
			const [to, from] = [event.target as Node, event.relatedTarget as Node];
			const { change, trigger } = latest.current.overlay;
			if (
				element.contains(from) &&
				!element.contains(to) &&
				!trigger.current?.contains(to)
			)
				change(false, "focus-out", event);
		};
		document.addEventListener("focusin", onFocusIn);
		return () => {
			document.removeEventListener("focusin", onFocusIn);
			handBackFocus(element, latest);
		};
	}, [open, latest]);

	if (!mounted && !keepMounted) return null;
	const own = {
		ref: popup,
		id,
		role: "dialog",
		popover: "manual",
		tabIndex: -1,
		className: cx("cv-popover", className),
		"aria-labelledby": props["aria-label"] ? undefined : ids("title"),
		"aria-describedby": ids("description"),
		"data-ending-style": open ? undefined : "",
		style: { ...floating, ...(mounted && { display: "block" }), ...style },
	};
	return renderElement("div", mergeProps(own, props), render);
}
