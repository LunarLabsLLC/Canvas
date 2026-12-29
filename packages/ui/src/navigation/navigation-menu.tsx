"use client";

import {
	type ComponentProps,
	createContext,
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useId,
	useLayoutEffect,
	useRef,
} from "react";
import { type RovingOptions, rovingIndex } from "../internal/focus/roving.js";
import { handBackFocus } from "../internal/focus/target.js";
import { usePart } from "../internal/id/parts.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import type { OverlayReason } from "../internal/overlay/parts.js";
import { type Overlay, useOverlay } from "../internal/overlay/state.js";
import type { PlacementProps } from "../internal/position/compute.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

type NavigationReason = Exclude<OverlayReason, "close-press"> | "item-press";

interface Menu {
	value: string | null;
	change(
		value: string | null,
		reason: NavigationReason,
		event?: Event,
	): boolean;
}

const MenuScope = createContext<Menu | null>(null);
const ItemScope = createContext<Overlay<NavigationReason> | null>(null);
const useItem = () => useScope(ItemScope, "NavigationMenuItem");

export type NavigationMenuProps = Omit<PartProps<"nav">, "defaultValue"> & {
	value?: string | null;
	defaultValue?: string | null;
	onValueChange?: ChangeHandler<string | null, NavigationReason>;
};
export type NavigationMenuItemProps = Omit<ComponentProps<"li">, "value"> & {
	value?: string;
};
export type NavigationMenuTriggerProps = PartProps<"button"> & {
	render?: RenderProp;
};
export type NavigationMenuPanelProps = PartProps<"div"> &
	PlacementProps & { render?: RenderProp };
export type NavigationMenuLinkProps = PartProps<"a"> & {
	current?: boolean;
	description?: ReactNode;
	render?: RenderProp;
};

function moveFocus(
	event: KeyboardEvent,
	stops: HTMLElement[],
	orientation: RovingOptions["orientation"],
) {
	const at = stops.indexOf(document.activeElement as HTMLElement);
	if (at < 0) return;
	const next = rovingIndex(event, at, stops.length, {
		orientation,
		loop: false,
	});
	if (next === undefined) return;
	event.preventDefault();
	stops[next]?.focus();
}

const linksIn = (panel: Element) => [
	...panel.querySelectorAll<HTMLElement>("a[href]"),
];

export function NavigationMenu({
	value: controlled,
	defaultValue = null,
	onValueChange,
	className,
	children,
	...props
}: NavigationMenuProps) {
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const own = {
		"aria-label": "Main",
		onKeyDown: (event: KeyboardEvent) =>
			moveFocus(
				event,
				[...event.currentTarget.querySelectorAll(":scope > ul > li")].flatMap(
					(item) => item.querySelector<HTMLElement>("a[href], button") ?? [],
				),
				"horizontal",
			),
	};
	return (
		<MenuScope value={{ value, change }}>
			<nav {...mergeProps(own, props)}>
				<ul className={cx("cv-navigation", className)}>{children}</ul>
			</nav>
		</MenuScope>
	);
}

export function NavigationMenuItem({
	value: ownValue,
	...props
}: NavigationMenuItemProps) {
	const menu = useScope(MenuScope, "NavigationMenu");
	const generated = useId();
	const value = ownValue ?? generated;
	const overlay = useOverlay<NavigationReason>({
		open: menu.value === value,
		onOpenChange: (open, { reason, event, cancel }) => {
			if (!menu.change(open ? value : null, reason, event)) cancel();
		},
	});
	const own = {
		onBlur: ({ currentTarget, relatedTarget, nativeEvent }: FocusEvent) => {
			if (relatedTarget && !currentTarget.contains(relatedTarget))
				overlay.change(false, "focus-out", nativeEvent);
		},
	};
	return (
		<ItemScope value={overlay}>
			<li {...mergeProps(own, props)} />
		</ItemScope>
	);
}

export function NavigationMenuTrigger({
	className,
	children,
	render,
	...props
}: NavigationMenuTriggerProps) {
	const { open, trigger, change, ids } = useItem();
	const own = {
		type: "button",
		ref: trigger,
		className: cx("cv-navigation-link", className),
		"aria-expanded": open,
		"aria-controls": ids("content"),
		onClick: ({ nativeEvent }: MouseEvent) =>
			change(!open, "trigger-press", nativeEvent),
		onKeyDown: (event: KeyboardEvent) => {
			const panel = document.getElementById(ids("content") ?? "");
			if (event.key !== "ArrowDown" || !open || !panel) return;
			event.preventDefault();
			linksIn(panel)[0]?.focus();
		},
		children: (
			<>
				{children}
				<span className="cv-glyph cv-glyph--down" aria-hidden="true" />
			</>
		),
	};
	return renderElement("button", mergeProps(own, props), render);
}

export function NavigationMenuPanel({
	side,
	align = "start",
	sideOffset = 6,
	alignOffset,
	collisionPadding,
	id: ownId,
	className,
	style,
	render,
	...props
}: NavigationMenuPanelProps) {
	const overlay = useItem();
	const { open, change } = overlay;
	const panel = useRef<HTMLDivElement>(null);
	const id = usePart(overlay, "content", ownId);
	const latest = useLatest({ overlay });
	useFloating(overlay, panel, {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
	});

	useLayoutEffect(() => {
		const element = panel.current;
		if (open && element) return () => handBackFocus(element, latest);
	}, [open, latest]);

	const own = {
		ref: panel,
		id,
		popover: "manual",
		className: cx("cv-popover cv-navigation-panel", className),
		"data-ending-style": open ? undefined : "",
		style: { ...floating, ...style },
		onClick: ({ target, nativeEvent }: MouseEvent) => {
			const { metaKey, ctrlKey, shiftKey } = nativeEvent;
			const elsewhere = metaKey || ctrlKey || shiftKey;
			if (!elsewhere && (target as Element).closest("a[href]"))
				change(false, "item-press", nativeEvent);
		},
		onKeyDown: (event: KeyboardEvent) =>
			moveFocus(event, linksIn(event.currentTarget), "vertical"),
	};
	return renderElement("div", mergeProps(own, props), render);
}

export function NavigationMenuLink({
	current = false,
	description,
	className,
	children,
	render,
	...props
}: NavigationMenuLinkProps) {
	const own = {
		className: cx("cv-navigation-link", className),
		"aria-current": current ? "page" : undefined,
		children: (
			<>
				{children}
				{description && (
					<span className="cv-navigation-description">{description}</span>
				)}
			</>
		),
	};
	return renderElement("a", mergeProps(own, props), render);
}
