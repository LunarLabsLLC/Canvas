import { createContext, type RefObject, useRef, useState } from "react";
import type { DismissReason } from "../dismiss/layers.js";
import type { RovingOptions } from "../focus/roving.js";
import {
	type Overlay,
	type OverlayOptions,
	useOverlay,
} from "../overlay/state.js";
import { headsTo, type Point } from "../pointer/corridor.js";
import type { Spot } from "../position/anchor.js";
import { useScope } from "../state/scope.js";

export type MenuReason =
	DismissReason | "trigger-press" | "item-press" | "focus-out";

export interface MenuOptions
	extends OverlayOptions<MenuReason>,
		Pick<RovingOptions, "loop"> {}

interface Nesting {
	parent: Menu;
	id: string;
	place: string;
}

interface Route {
	popup: HTMLElement;
	from: Point;
	until: number;
}

export interface Menu
	extends Overlay<MenuReason>,
		Required<Pick<RovingOptions, "loop">> {
	popup: RefObject<HTMLDivElement | null>;
	root: Pick<Overlay<MenuReason>, "trigger" | "change">;
	nested?: Nesting;
	spot?: Spot;
	kept: Record<string, unknown>;
	keep(key: string, value: unknown): void;
	sub: string | null;
	showSub(id: string | null): void;
	leaveFor(popup: HTMLElement, event: React.PointerEvent): void;
	crossing(event: React.PointerEvent): boolean;
}

export const MenuScope = createContext<Menu | null>(null);
export const useMenu = () =>
	useScope(MenuScope, "DropdownMenu> or <ContextMenu");

const grace = 300;

export function useMenuState(
	{ loop = true, ...options }: MenuOptions,
	nested?: Nesting,
): Menu {
	const parent = nested?.parent;
	const overlay = useOverlay<MenuReason>(options);
	const popup = useRef<HTMLDivElement>(null);
	const route = useRef<Route>(undefined);
	const [sub, showSub] = useState<string | null>(null);
	const [kept, setKept] = useState<Record<string, unknown>>({});
	return {
		...overlay,
		popup,
		nested,
		sub,
		showSub,
		root: parent?.root ?? overlay,
		loop: parent?.loop ?? loop,
		kept: parent?.kept ?? kept,
		keep:
			parent?.keep ??
			((key, value) => setKept((all) => ({ ...all, [key]: value }))),
		leaveFor: (popup, { clientX, clientY, timeStamp }) => {
			route.current = {
				popup,
				from: { x: clientX, y: clientY },
				until: timeStamp + grace,
			};
		},
		crossing: ({ clientX, clientY, timeStamp }) => {
			const known = route.current;
			const point = { x: clientX, y: clientY };
			if (
				known &&
				timeStamp < known.until &&
				headsTo(known.popup.getBoundingClientRect(), known.from, point)
			) {
				known.until = timeStamp + grace;
				return true;
			}
			route.current = undefined;
			return false;
		},
	};
}

export const ownIn = (menu: Element, selector: string) =>
	[...menu.querySelectorAll<HTMLElement>(selector)].filter(
		(element) => element.closest("[role=menu]") === menu,
	);

export const itemsIn = (menu: Element) => ownIn(menu, "[role^=menuitem]");

export const highlight = (
	element: HTMLElement | null | undefined,
	focusVisible: boolean,
) =>
	element?.focus({
		preventScroll: !focusVisible,
		focusVisible,
	} as FocusOptions);

export const fromKeyboard = (event?: Event) =>
	event !== undefined &&
	("key" in event ||
		(event.type === "click" && (event as MouseEvent).detail === 0));
