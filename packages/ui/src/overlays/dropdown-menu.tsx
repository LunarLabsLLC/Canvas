"use client";

import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { usePart } from "../internal/id/parts.js";
import {
	type MenuOptions,
	MenuScope,
	useMenu,
	useMenuState,
} from "../internal/menu/state.js";
import type { ButtonPartProps } from "../internal/overlay/parts.js";
import {
	idOf,
	mergeProps,
	renderElement,
} from "../internal/render/render-element.js";

export {
	MenuContent as DropdownMenuContent,
	type MenuContentProps as DropdownMenuContentProps,
} from "../internal/menu/content.js";
export {
	MenuCheckboxItem as DropdownMenuCheckboxItem,
	type MenuCheckboxItemProps as DropdownMenuCheckboxItemProps,
	MenuGroup as DropdownMenuGroup,
	type MenuGroupProps as DropdownMenuGroupProps,
	MenuItem as DropdownMenuItem,
	type MenuItemProps as DropdownMenuItemProps,
	MenuLabel as DropdownMenuLabel,
	type MenuLabelProps as DropdownMenuLabelProps,
	MenuRadioGroup as DropdownMenuRadioGroup,
	type MenuRadioGroupProps as DropdownMenuRadioGroupProps,
	MenuRadioItem as DropdownMenuRadioItem,
	type MenuRadioItemProps as DropdownMenuRadioItemProps,
	MenuSeparator as DropdownMenuSeparator,
	type MenuSeparatorProps as DropdownMenuSeparatorProps,
} from "../internal/menu/items.js";
export {
	MenuSub as DropdownMenuSub,
	MenuSubContent as DropdownMenuSubContent,
	type MenuSubContentProps as DropdownMenuSubContentProps,
	type MenuSubProps as DropdownMenuSubProps,
	MenuSubTrigger as DropdownMenuSubTrigger,
	type MenuSubTriggerProps as DropdownMenuSubTriggerProps,
} from "../internal/menu/sub.js";

export interface DropdownMenuProps extends MenuOptions {
	children?: ReactNode;
}
export type DropdownMenuTriggerProps = ButtonPartProps;

export function DropdownMenu({ children, ...options }: DropdownMenuProps) {
	return <MenuScope value={useMenuState(options)}>{children}</MenuScope>;
}

export function DropdownMenuTrigger({
	id,
	render,
	...props
}: DropdownMenuTriggerProps) {
	const menu = useMenu();
	const { open, trigger, change, ids } = menu;
	const own = {
		type: "button",
		ref: trigger,
		id: usePart(menu, "trigger", idOf(id, render)),
		"aria-haspopup": "menu",
		"aria-expanded": open,
		"aria-controls": ids("content"),
		onClick: ({ nativeEvent }: MouseEvent) =>
			change(!open, "trigger-press", nativeEvent),
		onKeyDown: (event: KeyboardEvent) => {
			if (open || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
			event.preventDefault();
			change(true, "trigger-press", event.nativeEvent);
		},
	};
	return renderElement("button", mergeProps(own, props), render);
}
