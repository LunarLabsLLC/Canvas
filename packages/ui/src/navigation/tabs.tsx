"use client";

import {
	createContext,
	type FocusEvent,
	type KeyboardEvent,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { type RovingOptions, rovingIndex } from "../internal/focus/roving.js";
import { tabbables } from "../internal/focus/tabbable.js";
import {
	mergeProps,
	mergeRefs,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

type TabsReason = "item-press" | "list-navigation";
type Rendered<Part> = Part & { render?: RenderProp };

interface TabsState extends RovingOptions {
	id: string;
	value: string | null;
	stop: string | null;
	activation: "automatic" | "manual";
	select(value: string, reason: TabsReason, event: Event): void;
	setFocused(value: string | null): void;
	setFirst(value: string | null): void;
}

const TabsScope = createContext<TabsState | null>(null);
const useTabs = () => useScope(TabsScope, "Tabs");

export type TabsProps = Omit<Rendered<PartProps<"div">>, "defaultValue"> &
	RovingOptions & {
		value?: string | null;
		defaultValue?: string | null;
		onValueChange?: ChangeHandler<string | null, TabsReason>;
		activation?: "automatic" | "manual";
	};
export type TabsListProps = Rendered<PartProps<"div">>;
export type TabsTabProps = Omit<Rendered<PartProps<"button">>, "value"> & {
	value: string;
};
export type TabsPanelProps = Rendered<PartProps<"div">> & {
	value: string;
	keepMounted?: boolean;
};

const partId = (id: string, part: string, value: string) =>
	`${id}-${part}-${encodeURIComponent(value)}`;

export function Tabs({
	value: controlled,
	defaultValue = null,
	onValueChange,
	orientation = "horizontal",
	activation = "automatic",
	loop = true,
	className,
	render,
	...props
}: TabsProps) {
	const id = useId();
	const [first, setFirst] = useState<string | null>(null);
	const [focused, setFocused] = useState<string | null>(null);
	const [own, select] = useControlled(controlled, defaultValue, onValueChange);
	const value = own ?? (controlled === undefined ? first : null);
	return (
		<TabsScope
			value={{
				id,
				value,
				stop: focused ?? value ?? first,
				orientation,
				activation,
				loop,
				select: (next, reason, event) => {
					if (next !== value) select(next, reason, event);
				},
				setFocused,
				setFirst,
			}}
		>
			{renderElement(
				"div",
				{
					...props,
					className: cx("cv-tabs", className),
					"data-orientation": orientation,
				},
				render,
			)}
		</TabsScope>
	);
}

const tabsIn = (list: Element) => [
	...list.querySelectorAll<HTMLElement>("[role=tab]"),
];

export function TabsList({
	className,
	children,
	ref,
	render,
	...props
}: TabsListProps) {
	const { value, orientation, loop, setFocused, setFirst } = useTabs();
	const list = useRef<HTMLDivElement>(null);
	const indicator = useRef<HTMLSpanElement>(null);

	useLayoutEffect(() => {
		const enabled = list.current?.querySelector<HTMLElement>(
			"[role=tab]:not([aria-disabled=true])",
		);
		setFirst(enabled?.dataset.value ?? null);
	}, [setFirst]);

	useLayoutEffect(() => {
		const [root, mark] = [list.current, indicator.current];
		if (!root || !mark) return;
		const tab = tabsIn(root).find((tab) => tab.dataset.value === value);
		if (!tab) {
			delete mark.dataset.visible;
			return;
		}
		const follow = () => {
			const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = tab;
			mark.style.setProperty("--active-tab-left", `${offsetLeft}px`);
			mark.style.setProperty("--active-tab-top", `${offsetTop}px`);
			mark.style.setProperty("--active-tab-width", `${offsetWidth}px`);
			mark.style.setProperty("--active-tab-height", `${offsetHeight}px`);
			mark.dataset.visible = "";
		};
		follow();
		const resized = new ResizeObserver(follow);
		resized.observe(root);
		resized.observe(tab);
		return () => resized.disconnect();
	}, [value]);

	const own = {
		role: "tablist",
		ref: mergeRefs(list, ref),
		className: cx("cv-tabs-list", className),
		"aria-orientation": orientation,
		onKeyDown: (event: KeyboardEvent) => {
			const tabs = tabsIn(event.currentTarget);
			const next = rovingIndex(
				event,
				tabs.indexOf(document.activeElement as HTMLElement),
				tabs.length,
				{ orientation, loop },
			);
			if (next === undefined) return;
			event.preventDefault();
			tabs[next]?.focus();
		},
		onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
			if (!currentTarget.contains(relatedTarget)) setFocused(null);
		},
		children: (
			<>
				{children}
				<span
					ref={indicator}
					className="cv-tabs-indicator"
					aria-hidden="true"
				/>
			</>
		),
	};
	return renderElement("div", mergeProps(own, props), render);
}

export function TabsTab({
	value,
	disabled = false,
	className,
	render,
	...props
}: TabsTabProps) {
	const tabs = useTabs();
	const selected = tabs.value === value;
	const own = {
		type: "button",
		role: "tab",
		id: partId(tabs.id, "tab", value),
		tabIndex: tabs.stop === value ? 0 : -1,
		className: cx("cv-tabs-tab", className),
		"aria-selected": selected,
		"aria-disabled": disabled || undefined,
		"aria-controls": selected ? partId(tabs.id, "panel", value) : undefined,
		"data-value": value,
		onFocus: ({ currentTarget, nativeEvent }: FocusEvent) => {
			if (currentTarget.matches(":focus-visible"))
				currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
			tabs.setFocused(value);
			if (!disabled && tabs.activation === "automatic")
				tabs.select(value, "list-navigation", nativeEvent);
		},
		onClick: ({ nativeEvent }: React.MouseEvent) => {
			if (!disabled) tabs.select(value, "item-press", nativeEvent);
		},
	};
	return renderElement("button", mergeProps(own, props), render);
}

export function TabsPanel({
	value,
	keepMounted = false,
	className,
	ref,
	render,
	...props
}: TabsPanelProps) {
	const tabs = useTabs();
	const panel = useRef<HTMLDivElement>(null);
	const [empty, setEmpty] = useState(true);
	const selected = tabs.value === value;
	useLayoutEffect(() => {
		if (panel.current) setEmpty(tabbables(panel.current).length === 0);
	});
	if (!selected && !keepMounted) return null;
	const own = {
		role: "tabpanel",
		ref: mergeRefs(panel, ref),
		id: partId(tabs.id, "panel", value),
		tabIndex: empty ? 0 : undefined,
		hidden: !selected,
		className: cx("cv-tabs-panel", className),
		"aria-labelledby": partId(tabs.id, "tab", value),
	};
	return renderElement("div", mergeProps(own, props), render);
}
