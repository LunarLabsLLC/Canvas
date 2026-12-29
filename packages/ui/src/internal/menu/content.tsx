import { type KeyboardEvent, useLayoutEffect, useState } from "react";
import { cx, type PartProps } from "../../lib/props.js";
import { isRtl, rovingIndex } from "../focus/roving.js";
import { type FinalFocus, handBackFocus } from "../focus/target.js";
import { createTypeahead } from "../focus/typeahead.js";
import { usePart } from "../id/parts.js";
import { floating, useFloating } from "../overlay/floating.js";
import type { PlacementProps } from "../position/compute.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../render/render-element.js";
import { useLatest } from "../state/latest.js";
import { fromKeyboard, highlight, itemsIn, useMenu } from "./state.js";

export type MenuContentProps = PartProps<"div"> &
	PlacementProps & {
		render?: RenderProp;
		finalFocus?: FinalFocus;
		keepMounted?: boolean;
	};

const labelOf = (item: HTMLElement) =>
	item.dataset.label ??
	item.querySelector(".cv-menu-item-text")?.textContent ??
	"";

export function MenuContent({
	side,
	align = "start",
	sideOffset,
	alignOffset,
	collisionPadding,
	finalFocus,
	keepMounted = false,
	id: ownId,
	className,
	style,
	render,
	...props
}: MenuContentProps) {
	const menu = useMenu();
	const { open, loop, popup, root, nested, change, showSub, ids } = menu;
	const isSub = nested !== undefined;
	const [typeahead] = useState(createTypeahead);
	const mounted = useFloating(
		menu,
		popup,
		{ side, align, sideOffset, alignOffset, collisionPadding },
		menu.spot,
	);
	const id = usePart(menu, "content", ownId, mounted);
	const latest = useLatest({ overlay: menu, finalFocus });

	useLayoutEffect(() => {
		const element = popup.current;
		if (!open || !element) return;
		const opener = latest.current.overlay.opener.current;
		const byKeyboard = fromKeyboard(opener);
		const items = itemsIn(element);
		const last = (opener as { key?: string } | undefined)?.key === "ArrowUp";
		if (byKeyboard) highlight(last ? items.at(-1) : items[0], true);
		else if (!isSub) highlight(element, false);
		return () => {
			showSub(null);
			handBackFocus(element, latest);
		};
	}, [open, isSub, popup, showSub, latest]);

	const onKeyDown = (event: KeyboardEvent) => {
		const { key, target, currentTarget, nativeEvent } = event;
		if ((target as Element).closest("[role=menu]") !== currentTarget) return;
		if (key === "Tab") {
			root.trigger.current?.focus();
			root.change(false, "focus-out", nativeEvent);
			return;
		}
		const items = itemsIn(currentTarget);
		const current = items.indexOf(document.activeElement as HTMLElement);
		const labels = items.map(labelOf);
		if (typeahead.accepts(event, labels)) {
			event.preventDefault();
			const found = typeahead.find(key, labels, current);
			if (found !== undefined) highlight(items[found], true);
		} else if (key === "Enter" || key === " ") {
			event.preventDefault();
			if (!event.repeat) items[current]?.click();
		} else if (
			isSub &&
			key === (isRtl(currentTarget) ? "ArrowRight" : "ArrowLeft")
		) {
			event.preventDefault();
			change(false, "trigger-press", nativeEvent);
		} else {
			const next = rovingIndex(event, current, items.length, { loop });
			if (next === undefined) return;
			event.preventDefault();
			highlight(items[next], true);
		}
	};

	if (!mounted && !keepMounted) return null;
	const own = {
		ref: popup,
		id,
		role: "menu",
		popover: "manual",
		tabIndex: -1,
		className: cx("cv-menu", className),
		"aria-labelledby": props["aria-label"] ? undefined : ids("trigger"),
		"data-ending-style": open ? undefined : "",
		style: { ...floating, ...style },
		onKeyDown,
	};
	return renderElement("div", mergeProps(own, props), render);
}
