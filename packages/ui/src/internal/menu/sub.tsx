import {
	type KeyboardEvent,
	type PointerEvent,
	type ReactNode,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { isRtl } from "../focus/roving.js";
import { usePart } from "../id/parts.js";
import { idOf, mergeProps } from "../render/render-element.js";
import { MenuContent, type MenuContentProps } from "./content.js";
import { Item, type ItemProps } from "./items.js";
import {
	fromKeyboard,
	highlight,
	itemsIn,
	type Menu,
	MenuScope,
	ownIn,
	useMenu,
	useMenuState,
} from "./state.js";

export interface MenuSubProps {
	children?: ReactNode;
}
export type MenuSubTriggerProps = Omit<ItemProps, "closeOnSelect">;
export type MenuSubContentProps = MenuContentProps;

const hoverDelay = 100;

export function MenuSub({ children }: MenuSubProps) {
	const parent = useMenu();
	const id = useId();
	const [order, setOrder] = useState(-1);
	const menu = useMenuState(
		{
			open: parent.open && parent.sub === id,
			onOpenChange: (open) => parent.showSub(open ? id : null),
		},
		{ parent, id, place: `${parent.nested?.place ?? ""}${order}/` },
	);
	const { trigger } = menu;
	useLayoutEffect(() => {
		const outer = trigger.current?.closest("[role=menu]");
		if (outer && trigger.current)
			setOrder(ownIn(outer, "[aria-haspopup]").indexOf(trigger.current));
	}, [trigger]);
	return <MenuScope value={menu}>{children}</MenuScope>;
}

export function MenuSubTrigger({
	id,
	disabled,
	render,
	...props
}: MenuSubTriggerProps) {
	const menu = useMenu();
	const { open, trigger, popup, change, ids, nested } = menu;
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const show = (event: Event) => {
		clearTimeout(timer.current);
		if (disabled) return;
		if (!open) change(true, "trigger-press", event);
		else if (fromKeyboard(event) && popup.current)
			highlight(itemsIn(popup.current)[0], true);
	};
	const own = {
		ref: trigger,
		id: usePart(menu, "trigger", idOf(id, render)),
		"aria-haspopup": "menu",
		"aria-expanded": open,
		"aria-controls": ids("content"),
		onPointerEnter: ({ pointerType, nativeEvent }: PointerEvent) => {
			if (pointerType === "touch") return;
			clearTimeout(timer.current);
			timer.current = setTimeout(() => show(nativeEvent), hoverDelay);
		},
		onPointerLeave: (event: PointerEvent) => {
			clearTimeout(timer.current);
			if (open && popup.current) nested?.parent.leaveFor(popup.current, event);
		},
		onKeyDown: (event: KeyboardEvent) => {
			const forward = isRtl(event.currentTarget) ? "ArrowLeft" : "ArrowRight";
			if (event.key !== forward) return;
			event.preventDefault();
			show(event.nativeEvent);
		},
	};
	return (
		<MenuScope value={nested?.parent as Menu}>
			<Item
				{...mergeProps(own, props)}
				sub={nested?.id}
				disabled={disabled}
				render={render}
				closeOnSelect={false}
				onPress={show}
				extra={
					<span className="cv-glyph cv-glyph--forward" aria-hidden="true" />
				}
			/>
		</MenuScope>
	);
}

export function MenuSubContent({
	side = "inline-end",
	alignOffset = -5,
	...props
}: MenuSubContentProps) {
	return <MenuContent side={side} alignOffset={alignOffset} {...props} />;
}
