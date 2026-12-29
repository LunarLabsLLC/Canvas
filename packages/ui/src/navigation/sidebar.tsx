"use client";

import {
	type ComponentProps,
	createContext,
	type MouseEvent,
	type ReactNode,
	useId,
	useState,
	useSyncExternalStore,
} from "react";
import { followsLink } from "../internal/pointer/follow.js";
import {
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerTrigger,
} from "../overlays/drawer.js";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "../overlays/popover.js";
import { Tooltip } from "../overlays/tooltip.js";

const narrow = "(max-width: 47.99rem)";

const subscribe = (listener: () => void) => {
	const query = matchMedia(narrow);
	query.addEventListener("change", listener);
	return () => query.removeEventListener("change", listener);
};

interface SidebarState {
	id: string;
	drawer: "none" | "outside" | "inside";
	collapsed: boolean;
	change(collapsed: boolean, reason: "trigger-press", event: Event): void;
	close(): void;
}

const SidebarScope = createContext<SidebarState | null>(null);
const useSidebar = () => useScope(SidebarScope, "SidebarProvider");

export interface SidebarProviderProps {
	children?: ReactNode;
	collapsed?: boolean;
	defaultCollapsed?: boolean;
	onCollapsedChange?: ChangeHandler<boolean, "trigger-press">;
}
export type SidebarProps = PartProps<"nav">;
export type SidebarTriggerProps = PartProps<"button">;
export type SidebarGroupProps = PartProps<"ul"> & { label?: ReactNode };
export type SidebarItemProps = PartProps<"a"> & {
	icon?: ReactNode;
	current?: boolean;
	render?: RenderProp;
};
export type SidebarSectionProps = Omit<PartProps<"button">, "children"> & {
	label: string;
	icon?: ReactNode;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: ChangeHandler<boolean, "trigger-press">;
	children?: ReactNode;
};

export function SidebarProvider({
	children,
	collapsed: controlled,
	defaultCollapsed = false,
	onCollapsedChange,
}: SidebarProviderProps) {
	const id = useId();
	const [open, setOpen] = useState(false);
	const [wanted, change] = useControlled(
		controlled,
		defaultCollapsed,
		onCollapsedChange,
	);
	const small = useSyncExternalStore(
		subscribe,
		() => matchMedia(narrow).matches,
		() => false,
	);
	return (
		<SidebarScope
			value={{
				id,
				drawer: small ? "outside" : "none",
				collapsed: wanted && !small,
				change,
				close: () => setOpen(false),
			}}
		>
			<Drawer open={small && open} onOpenChange={setOpen}>
				{children}
			</Drawer>
		</SidebarScope>
	);
}

export function Sidebar({
	"aria-label": label = "Sidebar",
	id,
	className,
	...props
}: SidebarProps) {
	const sidebar = useSidebar();
	const { drawer, collapsed, close } = sidebar;
	const own = {
		id: id ?? sidebar.id,
		className: cx("cv-sidebar", className),
		"aria-label": label,
		"data-wide": drawer === "none" ? "" : undefined,
		"data-collapsed": collapsed ? "" : undefined,
		onClick: (event: MouseEvent) => {
			if (followsLink(event)) close();
		},
	};
	const nav = <nav {...mergeProps(own, props)} />;
	if (drawer === "none") return nav;
	return (
		<DrawerContent side="start" aria-label={label}>
			<SidebarScope value={{ ...sidebar, drawer: "inside" }}>
				{nav}
			</SidebarScope>
		</DrawerContent>
	);
}

export function SidebarTrigger({ className, ...props }: SidebarTriggerProps) {
	const { id, drawer, collapsed, change } = useSidebar();
	const own = {
		className: cx("cv-button cv-button--ghost cv-button--icon", className),
		"aria-label": "Sidebar",
		children: (
			<span className="cv-glyph cv-glyph--sidebar" aria-hidden="true" />
		),
	};
	if (drawer === "outside")
		return <DrawerTrigger {...mergeProps(own, props)} />;
	if (drawer === "inside")
		return <DrawerClose aria-expanded {...mergeProps(own, props)} />;
	const toggle = {
		...own,
		type: "button",
		"aria-expanded": !collapsed,
		"aria-controls": id,
		onClick: ({ nativeEvent }: MouseEvent) =>
			change(!collapsed, "trigger-press", nativeEvent),
	};
	return <button {...mergeProps(toggle, props)} />;
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-sidebar-header", className)} {...props} />;
}

export function SidebarBody({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-sidebar-body", className)} {...props} />;
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-sidebar-footer", className)} {...props} />;
}

export function SidebarLabel({ className, ...props }: ComponentProps<"span">) {
	return <span className={cx("cv-sidebar-label", className)} {...props} />;
}

export function SidebarGroup({
	label,
	className,
	...props
}: SidebarGroupProps) {
	const id = useId();
	return (
		<div className="cv-sidebar-group">
			{label && (
				<div id={id} className="cv-sidebar-group-label">
					{label}
				</div>
			)}
			<ul
				className={cx("cv-sidebar-list", className)}
				aria-labelledby={label ? id : undefined}
				{...props}
			/>
		</div>
	);
}

const withIcon = (icon: ReactNode, label: ReactNode) => (
	<>
		{icon && (
			<span className="cv-sidebar-icon" aria-hidden="true">
				{icon}
			</span>
		)}
		<SidebarLabel>{label}</SidebarLabel>
	</>
);

export function SidebarItem({
	icon,
	current = false,
	className,
	children,
	render,
	...props
}: SidebarItemProps) {
	const { collapsed } = useSidebar();
	const own = {
		className: cx("cv-sidebar-item", className),
		"aria-current": current ? "page" : undefined,
		children: withIcon(icon, children),
	};
	return (
		<li>
			<Tooltip
				content={children}
				type="label"
				side="inline-end"
				disabled={!collapsed}
			>
				{renderElement("a", mergeProps(own, props), render)}
			</Tooltip>
		</li>
	);
}

export function SidebarSection({
	label,
	icon,
	open: controlled,
	defaultOpen = false,
	onOpenChange,
	className,
	children,
	...props
}: SidebarSectionProps) {
	const sidebar = useSidebar();
	const [open, change] = useControlled(controlled, defaultOpen, onOpenChange);
	const id = useId();
	const own = {
		className: cx("cv-sidebar-item", className),
		children: (
			<>
				{withIcon(icon, label)}
				<span className="cv-glyph cv-glyph--forward" aria-hidden="true" />
			</>
		),
	};
	const list = (
		<SidebarScope value={{ ...sidebar, collapsed: false }}>
			<ul id={id} className="cv-sidebar-list" aria-label={label}>
				{children}
			</ul>
		</SidebarScope>
	);
	if (sidebar.collapsed)
		return (
			<li>
				<Popover>
					<Tooltip content={label} type="label" side="inline-end">
						<PopoverTrigger {...mergeProps(own, props)} />
					</Tooltip>
					<PopoverContent
						side="inline-end"
						align="start"
						aria-label={label}
						className="cv-sidebar-flyout"
						keepMounted
					>
						{list}
					</PopoverContent>
				</Popover>
			</li>
		);
	const toggle = {
		...own,
		type: "button",
		"aria-expanded": open,
		"aria-controls": id,
		onClick: ({ nativeEvent }: MouseEvent) =>
			change(!open, "trigger-press", nativeEvent),
	};
	return (
		<li>
			<button {...mergeProps(toggle, props)} />
			<div hidden={!open}>{list}</div>
		</li>
	);
}
