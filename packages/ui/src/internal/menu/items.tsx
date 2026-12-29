import {
	createContext,
	type ReactNode,
	use,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { cx, type PartProps } from "../../lib/props.js";
import { type Parts, usePart, useParts } from "../id/parts.js";
import {
	idOf,
	mergeProps,
	type RenderProp,
	renderElement,
} from "../render/render-element.js";
import {
	ariaShortcut,
	formatShortcut,
	useApple,
} from "../shortcut/shortcut.js";
import { type ChangeHandler, createDetails } from "../state/change.js";
import { useScope } from "../state/scope.js";
import { highlight, ownIn, useMenu } from "./state.js";

type DivProps = PartProps<"div"> & { render?: RenderProp };

interface ItemOptions {
	label?: string;
	disabled?: boolean;
	closeOnSelect?: boolean;
}
export type ItemProps = Omit<DivProps, "onSelect" | "defaultChecked"> &
	ItemOptions;
export type MenuGroupProps = DivProps;
export type MenuLabelProps = DivProps;
export type MenuSeparatorProps = DivProps;
export type MenuItemProps = ItemProps & {
	value?: string;
	destructive?: boolean;
	shortcut?: string;
	onSelect?: (event: Event) => void;
};
export type MenuCheckboxItemProps = ItemProps & {
	value: string;
	checked?: boolean;
	defaultChecked?: boolean;
	onCheckedChange?: ChangeHandler<boolean, "item-press">;
};
export type MenuRadioItemProps = ItemProps & { value: string };
export type MenuRadioGroupProps<Value extends string = string> = Omit<
	DivProps,
	"defaultValue"
> & {
	name?: string;
	value?: Value | null;
	defaultValue?: Value | null;
	onValueChange?: ChangeHandler<Value, "item-press">;
};

export function Item({
	role = "menuitem",
	label,
	sub,
	disabled = false,
	closeOnSelect = true,
	onPress,
	className,
	children,
	extra,
	render,
	...props
}: ItemProps & {
	sub?: string;
	onPress: (event: Event) => void;
	extra?: ReactNode;
}) {
	const menu = useMenu();
	const [highlighted, setHighlighted] = useState(false);
	const own = {
		role,
		tabIndex: -1,
		className: cx("cv-menu-item", className),
		"aria-disabled": disabled || undefined,
		"data-highlighted": highlighted ? "" : undefined,
		"data-label": label,
		onFocus: () => {
			setHighlighted(true);
			if (menu.sub !== sub) menu.showSub(null);
		},
		onBlur: () => setHighlighted(false),
		onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
			const { currentTarget } = event;
			if (currentTarget !== document.activeElement && !menu.crossing(event))
				highlight(currentTarget, false);
		},
		onPointerLeave: ({ currentTarget }: React.PointerEvent<HTMLElement>) =>
			highlight(currentTarget.closest<HTMLElement>("[role=menu]"), false),
		onClick: (event: React.MouseEvent) => {
			if (disabled) {
				event.preventDefault();
				return;
			}
			onPress(event.nativeEvent);
			if (closeOnSelect && !event.nativeEvent.defaultPrevented)
				menu.root.change(false, "item-press", event.nativeEvent);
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

export function MenuItem({
	destructive,
	shortcut,
	value,
	onSelect,
	className,
	...props
}: MenuItemProps) {
	const apple = useApple();
	return (
		<Item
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
	name: string,
	value: Value | undefined,
	initial: Value,
	onChange?: ChangeHandler<Value, "item-press">,
) {
	const { nested, kept, keep } = useMenu();
	const key = `${nested?.place ?? ""}${name}`;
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

export function MenuCheckboxItem({
	value,
	checked: controlled,
	defaultChecked = false,
	onCheckedChange,
	...props
}: MenuCheckboxItemProps) {
	const [checked, change] = useKept(
		`checkbox-${value}`,
		controlled,
		defaultChecked,
		onCheckedChange,
	);
	return (
		<Item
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
const useRadios = () =>
	useScope(RadioScope, "DropdownMenuRadioGroup> or <ContextMenuRadioGroup");
const GroupParts = createContext<Parts | null>(null);

export function MenuRadioGroup<Value extends string = string>({
	name,
	value: controlled,
	defaultValue = null,
	onValueChange,
	...props
}: MenuRadioGroupProps<Value>) {
	const group = useRef<HTMLDivElement>(null);
	const [order, setOrder] = useState(-1);
	useLayoutEffect(() => {
		const menu = group.current?.closest("[role=menu]");
		if (menu && group.current)
			setOrder(ownIn(menu, "[data-radio-group]").indexOf(group.current));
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
			<MenuGroup
				{...mergeProps({ ref: group, "data-radio-group": "" }, props)}
			/>
		</RadioScope>
	);
}

export function MenuRadioItem({ value, ...props }: MenuRadioItemProps) {
	const group = useRadios();
	const checked = group.value === value;
	return (
		<Item
			role="menuitemradio"
			aria-checked={checked}
			closeOnSelect={false}
			onPress={(event) => group.change(value, event)}
			extra={checked && check}
			{...props}
		/>
	);
}

export function MenuGroup({ render, ...props }: MenuGroupProps) {
	const parts = useParts();
	const own = { role: "group", "aria-labelledby": parts.ids("label") };
	return (
		<GroupParts value={parts}>
			{renderElement("div", mergeProps(own, props), render)}
		</GroupParts>
	);
}

export function MenuLabel({ id, className, render, ...props }: MenuLabelProps) {
	const own = {
		id: usePart(use(GroupParts), "label", idOf(id, render)),
		className: cx("cv-menu-label", className),
	};
	return renderElement("div", { ...props, ...own }, render);
}

export function MenuSeparator({
	className,
	render,
	...props
}: MenuSeparatorProps) {
	const own = {
		role: "separator",
		className: cx("cv-menu-separator", className),
	};
	return renderElement("div", { ...own, ...props }, render);
}
