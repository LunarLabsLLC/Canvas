"use client";

import {
	createContext,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useEffect,
	useState,
} from "react";
import { isRtl } from "../internal/focus/roving.js";
import {
	MenuContent,
	type MenuContentProps,
} from "../internal/menu/content.js";
import {
	type MenuOptions,
	MenuScope,
	useMenu,
	useMenuState,
} from "../internal/menu/state.js";
import { useLongPress } from "../internal/pointer/long-press.js";
import type { Spot } from "../internal/position/anchor.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import type { Named, PartProps } from "../lib/props.js";

export {
	MenuCheckboxItem as ContextMenuCheckboxItem,
	type MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
	MenuGroup as ContextMenuGroup,
	type MenuGroupProps as ContextMenuGroupProps,
	MenuItem as ContextMenuItem,
	type MenuItemProps as ContextMenuItemProps,
	MenuLabel as ContextMenuLabel,
	type MenuLabelProps as ContextMenuLabelProps,
	MenuRadioGroup as ContextMenuRadioGroup,
	type MenuRadioGroupProps as ContextMenuRadioGroupProps,
	MenuRadioItem as ContextMenuRadioItem,
	type MenuRadioItemProps as ContextMenuRadioItemProps,
	MenuSeparator as ContextMenuSeparator,
	type MenuSeparatorProps as ContextMenuSeparatorProps,
} from "../internal/menu/items.js";
export {
	MenuSub as ContextMenuSub,
	MenuSubContent as ContextMenuSubContent,
	type MenuSubContentProps as ContextMenuSubContentProps,
	type MenuSubProps as ContextMenuSubProps,
	MenuSubTrigger as ContextMenuSubTrigger,
	type MenuSubTriggerProps as ContextMenuSubTriggerProps,
} from "../internal/menu/sub.js";

interface Aim {
	count: number;
	spot?: Spot;
	at(spot: Spot): void;
}

const AimScope = createContext<Aim | null>(null);
const useAim = () => useScope(AimScope, "ContextMenu");

export interface ContextMenuProps
	extends Omit<MenuOptions, "open" | "defaultOpen"> {
	children?: ReactNode;
}
export type ContextMenuTriggerProps = PartProps<"div"> & {
	render?: RenderProp;
};
export type ContextMenuContentProps = MenuContentProps & Named;

export function ContextMenu({ children, ...options }: ContextMenuProps) {
	const [aimed, setAimed] = useState<Omit<Aim, "at">>({ count: 0 });
	const menu = useMenuState(options);
	const at = (spot: Spot) =>
		setAimed(({ count }) => ({ count: count + 1, spot }));
	return (
		<AimScope value={{ ...aimed, at }}>
			<MenuScope value={{ ...menu, spot: aimed.spot }}>{children}</MenuScope>
		</AimScope>
	);
}

export function ContextMenuTrigger({
	render,
	...props
}: ContextMenuTriggerProps) {
	const { open, trigger, change } = useMenu();
	const aim = useAim();
	const show = (area: HTMLElement, x: number, y: number, event: Event) => {
		event.preventDefault();
		if (!open) trigger.current = document.activeElement as HTMLElement;
		const { left, top } = area.getBoundingClientRect();
		aim.at({ area, x: x - left, y: y - top });
		change(true, "trigger-press", event);
	};
	const longPress = useLongPress((area, press) =>
		show(area, press.clientX, press.clientY, press),
	);
	const own = {
		...longPress.area,
		className: "cv-menu-area",
		onContextMenu: (event: MouseEvent<HTMLElement>) => {
			const { currentTarget, clientX, clientY, nativeEvent } = event;
			if (nativeEvent.defaultPrevented) return;
			longPress.stop();
			if (longPress.tookOver()) event.preventDefault();
			else show(currentTarget, clientX, clientY, nativeEvent);
		},
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			const { key, shiftKey, target, currentTarget, nativeEvent } = event;
			const asked = key === "ContextMenu" || (shiftKey && key === "F10");
			if (!asked || nativeEvent.defaultPrevented) return;
			const { left, right, bottom } = (
				target as Element
			).getBoundingClientRect();
			const x = isRtl(currentTarget) ? right : left;
			show(currentTarget, x, bottom, nativeEvent);
		},
	};
	return renderElement("div", mergeProps(own, props), render);
}

export function ContextMenuContent({
	sideOffset = 2,
	alignOffset = 2,
	...props
}: ContextMenuContentProps) {
	const menu = useMenu();
	const { open, popup } = menu;
	const latest = useLatest(menu);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event: PointerEvent) => {
			if (event.button === 2 && !popup.current?.contains(event.target as Node))
				latest.current.dismiss("outside-press", event);
		};
		document.addEventListener("pointerdown", onPointerDown, true);
		return () =>
			document.removeEventListener("pointerdown", onPointerDown, true);
	}, [open, popup, latest]);

	const own = { onContextMenu: (event: MouseEvent) => event.preventDefault() };
	return (
		<MenuContent
			key={useAim().count}
			sideOffset={sideOffset}
			alignOffset={alignOffset}
			{...mergeProps(own, props)}
		/>
	);
}
