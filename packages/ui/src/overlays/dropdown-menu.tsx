"use client";

import {
	createContext,
	type KeyboardEvent,
	type ReactNode,
	use,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import type { DismissReason } from "../internal/dismiss/layers.js";
import { type RovingOptions, rovingIndex } from "../internal/focus/roving.js";
import { type FinalFocus, handBackFocus } from "../internal/focus/target.js";
import { createTypeahead } from "../internal/focus/typeahead.js";
import { type Parts, usePart, useParts } from "../internal/id/parts.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import type { ButtonPartProps } from "../internal/overlay/parts.js";
import {
	type Overlay,
	type OverlayOptions,
	useOverlay,
} from "../internal/overlay/state.js";
import type { PlacementProps } from "../internal/position/compute.js";
import {
	idOf,
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import {
	ariaShortcut,
	formatShortcut,
	useApple,
} from "../internal/shortcut/shortcut.js";
import { type ChangeHandler, createDetails } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

type MenuReason = DismissReason | "trigger-press" | "item-press" | "focus-out";

interface Menu extends Overlay<MenuReason>, Pick<RovingOptions, "loop"> {
	kept: Record<string, unknown>;
	keep(key: string, value: unknown): void;
}

const MenuScope = createContext<Menu | null>(null);
const useMenu = () => useScope(MenuScope, "DropdownMenu");
const GroupParts = createContext<Parts | null>(null);

type DivProps = PartProps<"div"> & { render?: RenderProp };

export interface DropdownMenuProps
	extends OverlayOptions<MenuReason>,
		Pick<RovingOptions, "loop"> {
	children?: ReactNode;
}
export type DropdownMenuTriggerProps = ButtonPartProps;
export type DropdownMenuContentProps = DivProps &
	PlacementProps & { finalFocus?: FinalFocus; keepMounted?: boolean };
export type DropdownMenuGroupProps = DivProps;
export type DropdownMenuLabelProps = DivProps;
export type DropdownMenuSeparatorProps = DivProps;
interface ItemOptions {
	label?: string;
	disabled?: boolean;
	closeOnSelect?: boolean;
}
type ItemProps = Omit<DivProps, "onSelect" | "defaultChecked"> & ItemOptions;
export type DropdownMenuItemProps = ItemProps & {
	value?: string;
	destructive?: boolean;
	shortcut?: string;
	onSelect?: (event: Event) => void;
};
export type DropdownMenuCheckboxItemProps = ItemProps & {
	value: string;
	checked?: boolean;
	defaultChecked?: boolean;
	onCheckedChange?: ChangeHandler<boolean, "item-press">;
};
export type DropdownMenuRadioItemProps = ItemProps & { value: string };
export type DropdownMenuRadioGroupProps<Value extends string = string> = Omit<
	DivProps,
	"defaultValue"
> & {
	name?: string;
	value?: Value | null;
	defaultValue?: Value | null;
	onValueChange?: ChangeHandler<Value, "item-press">;
};

const itemsIn = (menu: Element) => [
	...menu.querySelectorAll<HTMLElement>("[role^=menuitem]"),
];

const labelOf = (item: HTMLElement) =>
	item.dataset.label ??
	item.querySelector(".cv-menu-item-text")?.textContent ??
	"";

const highlight = (element: HTMLElement | undefined, focusVisible: boolean) =>
	element?.focus({
		preventScroll: !focusVisible,
		focusVisible,
	} as FocusOptions);

export function DropdownMenu({
	loop = true,
	children,
	...options
}: DropdownMenuProps) {
	const overlay = useOverlay<MenuReason>(options);
	const [kept, setKept] = useState<Record<string, unknown>>({});
	const keep = (key: string, value: unknown) =>
		setKept((all) => ({ ...all, [key]: value }));
	return (
		<MenuScope value={{ ...overlay, loop, kept, keep }}>{children}</MenuScope>
	);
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
		onClick: ({ nativeEvent }: React.MouseEvent) =>
			change(!open, "trigger-press", nativeEvent),
		onKeyDown: (event: KeyboardEvent) => {
			if (open || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
			event.preventDefault();
			change(true, "trigger-press", event.nativeEvent);
		},
	};
	return renderElement("button", mergeProps(own, props), render);
}

export function DropdownMenuContent({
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
}: DropdownMenuContentProps) {
	const menu = useMenu();
	const { open, loop, trigger, change, ids } = menu;
	const popup = useRef<HTMLDivElement>(null);
	const [typeahead] = useState(createTypeahead);
	const mounted = useFloating(menu, popup, {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
	});
	const id = usePart(menu, "content", ownId, mounted);
	const latest = useLatest({ overlay: menu, finalFocus });

	useLayoutEffect(() => {
		const element = popup.current;
		if (!open || !element) return;
		const opener = latest.current.overlay.opener.current as
			| (UIEvent & { key?: string })
			| undefined;
		const items = itemsIn(element);
		const first = opener?.key === "ArrowUp" ? items.at(-1) : items[0];
		const byKeyboard = opener?.key !== undefined || opener?.detail === 0;
		highlight(byKeyboard ? first : element, byKeyboard);
		return () => handBackFocus(element, latest);
	}, [open, latest]);

	const onKeyDown = (event: KeyboardEvent) => {
		const { key, nativeEvent } = event;
		if (key === "Tab") {
			trigger.current?.focus();
			change(false, "focus-out", nativeEvent);
			return;
		}
		const items = itemsIn(event.currentTarget);
		const current = items.indexOf(document.activeElement as HTMLElement);
		const labels = items.map(labelOf);
		if (typeahead.accepts(event, labels)) {
			event.preventDefault();
			const found = typeahead.find(key, labels, current);
			if (found !== undefined) highlight(items[found], true);
		} else if (key === "Enter" || key === " ") {
			event.preventDefault();
			if (!event.repeat) items[current]?.click();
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

function MenuItem({
	role = "menuitem",
	label,
	disabled = false,
	closeOnSelect = true,
	onPress,
	className,
	children,
	extra,
	render,
	...props
}: ItemProps & { onPress: (event: Event) => void; extra?: ReactNode }) {
	const { change } = useMenu();
	const [highlighted, setHighlighted] = useState(false);
	const own = {
		role,
		tabIndex: -1,
		className: cx("cv-menu-item", className),
		"aria-disabled": disabled || undefined,
		"data-highlighted": highlighted ? "" : undefined,
		"data-label": label,
		onFocus: () => setHighlighted(true),
		onBlur: () => setHighlighted(false),
		onPointerMove: ({ currentTarget }: React.PointerEvent<HTMLElement>) => {
			if (currentTarget !== document.activeElement)
				highlight(currentTarget, false);
		},
		onPointerLeave: ({ currentTarget }: React.PointerEvent<HTMLElement>) =>
			highlight(
				currentTarget.closest<HTMLElement>("[role=menu]") ?? undefined,
				false,
			),
		onClick: (event: React.MouseEvent) => {
			if (disabled) {
				event.preventDefault();
				return;
			}
			onPress(event.nativeEvent);
			if (closeOnSelect && !event.nativeEvent.defaultPrevented)
				change(false, "item-press", event.nativeEvent);
		},
		children: (
			<>
				<span className="cv-menu-item-text">{children}</span>
				{extra}
			</>
		),
	};
	return renderElement("div", mergeProps(own, props), render);
}

export function DropdownMenuItem({
	destructive,
	shortcut,
	value,
	onSelect,
	className,
	...props
}: DropdownMenuItemProps) {
	const apple = useApple();
	return (
		<MenuItem
			className={cx(destructive && "cv-menu-item--danger", className)}
			aria-keyshortcuts={shortcut && ariaShortcut(shortcut, apple)}
			data-value={value}
			onPress={(event) => onSelect?.(event)}
			extra={
				shortcut && (
					<span className="cv-menu-shortcut" aria-hidden="true">
						{formatShortcut(shortcut, apple)}
					</span>
				)
			}
			{...props}
		/>
	);
}

const check = <span className="cv-glyph cv-glyph--check" aria-hidden="true" />;

function useKept<Value>(
	key: string,
	value: Value | undefined,
	initial: Value,
	onChange?: ChangeHandler<Value, "item-press">,
) {
	const { kept, keep } = useMenu();
	const own = key in kept ? (kept[key] as Value) : initial;
	const current = value === undefined ? own : value;
	const change = (next: Value, event: Event) => {
		if (Object.is(next, current)) return;
		const details = createDetails("item-press", event);
		onChange?.(next, details);
		if (value === undefined && !details.canceled) keep(key, next);
	};
	return [current, change] as const;
}

export function DropdownMenuCheckboxItem({
	value,
	checked: controlled,
	defaultChecked = false,
	onCheckedChange,
	...props
}: DropdownMenuCheckboxItemProps) {
	const [checked, change] = useKept(
		`checkbox-${value}`,
		controlled,
		defaultChecked,
		onCheckedChange,
	);
	return (
		<MenuItem
			role="menuitemcheckbox"
			aria-checked={checked}
			closeOnSelect={false}
			onPress={(event) => change(!checked, event)}
			extra={checked && check}
			{...props}
		/>
	);
}

interface MenuRadios {
	value: string | null;
	change(value: string, event: Event): void;
}

const RadioScope = createContext<MenuRadios | null>(null);
const useRadios = () => useScope(RadioScope, "DropdownMenuRadioGroup");

export function DropdownMenuRadioGroup<Value extends string = string>({
	name,
	value: controlled,
	defaultValue = null,
	onValueChange,
	...props
}: DropdownMenuRadioGroupProps<Value>) {
	const group = useRef<HTMLDivElement>(null);
	const [order, setOrder] = useState(-1);
	useLayoutEffect(() => {
		const groups = group.current
			?.closest("[role=menu]")
			?.querySelectorAll("[data-radio-group]");
		setOrder([...(groups ?? [])].indexOf(group.current as Element));
	}, []);
	const [value, change] = useKept<Value | null>(
		`radio-${name ?? order}`,
		controlled,
		defaultValue,
		onValueChange as ChangeHandler<Value | null, "item-press">,
	);
	return (
		<RadioScope
			value={{ value, change: (next, event) => change(next as Value, event) }}
		>
			<DropdownMenuGroup
				{...mergeProps({ ref: group, "data-radio-group": "" }, props)}
			/>
		</RadioScope>
	);
}

export function DropdownMenuRadioItem({
	value,
	...props
}: DropdownMenuRadioItemProps) {
	const group = useRadios();
	const checked = group.value === value;
	return (
		<MenuItem
			role="menuitemradio"
			aria-checked={checked}
			closeOnSelect={false}
			onPress={(event) => group.change(value, event)}
			extra={checked && check}
			{...props}
		/>
	);
}

export function DropdownMenuGroup({
	render,
	...props
}: DropdownMenuGroupProps) {
	const parts = useParts();
	const own = { role: "group", "aria-labelledby": parts.ids("label") };
	return (
		<GroupParts value={parts}>
			{renderElement("div", mergeProps(own, props), render)}
		</GroupParts>
	);
}

export function DropdownMenuLabel({
	id,
	className,
	render,
	...props
}: DropdownMenuLabelProps) {
	const own = {
		id: usePart(use(GroupParts), "label", idOf(id, render)),
		className: cx("cv-menu-label", className),
	};
	return renderElement("div", { ...props, ...own }, render);
}

export function DropdownMenuSeparator({
	className,
	render,
	...props
}: DropdownMenuSeparatorProps) {
	const own = {
		role: "separator",
		className: cx("cv-menu-separator", className),
	};
	return renderElement("div", { ...own, ...props }, render);
}
