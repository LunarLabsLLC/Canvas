"use client";

import {
	type ComponentProps,
	type CSSProperties,
	createContext,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { isRtl, rovingIndex } from "../internal/focus/roving.js";
import { tabbables } from "../internal/focus/tabbable.js";
import {
	ModalContent,
	type ModalContentProps,
} from "../internal/overlay/modal.js";
import {
	type ButtonPartProps,
	type DescriptionPartProps,
	OverlayClose,
	OverlayDescription,
	type OverlayReason,
	OverlayTitle,
	OverlayTrigger,
	type TitlePartProps,
} from "../internal/overlay/parts.js";
import {
	type Overlay,
	type OverlayOptions,
	useOverlay,
} from "../internal/overlay/state.js";
import { createSwipe, settle, still } from "../internal/pointer/swipe.js";
import { physical } from "../internal/position/compute.js";
import { mergeProps } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";

type DrawerReason = OverlayReason | "swipe";
type SnapReason = "swipe" | "handle-press" | "step-key";

interface Drawer {
	overlay: Overlay<DrawerReason>;
	modal: boolean;
	dismissible: boolean;
	snaps: number[];
	snap: number | undefined;
	setSnap(snap: number | undefined, reason: SnapReason, event: Event): void;
}

const DrawerScope = createContext<Drawer | null>(null);
const useDrawer = () => useScope(DrawerScope, "Drawer");

export interface DrawerProps extends OverlayOptions<DrawerReason> {
	children?: React.ReactNode;
	modal?: boolean;
	snapPoints?: number[];
	snapPoint?: number;
	defaultSnapPoint?: number;
	onSnapPointChange?: ChangeHandler<number, SnapReason>;
}
export type DrawerTriggerProps = ButtonPartProps;
export type DrawerCloseProps = ButtonPartProps;
export type DrawerTitleProps = TitlePartProps;
export type DrawerDescriptionProps = DescriptionPartProps;
export type DrawerContentProps = ModalContentProps & {
	side?: "start" | "end" | "top" | "bottom";
};
export type DrawerHandleProps = PartProps<"button">;

export function Drawer({
	children,
	modal = true,
	dismissible = true,
	closeOnOutsidePress = modal,
	snapPoints = [],
	snapPoint,
	defaultSnapPoint,
	onSnapPointChange,
	...options
}: DrawerProps) {
	const overlay = useOverlay({ ...options, dismissible, closeOnOutsidePress });
	const snaps = [...snapPoints].sort((first, second) => first - second);
	const [snap, setSnap] = useControlled<number | undefined, SnapReason>(
		snapPoint,
		defaultSnapPoint ?? snaps[0],
		(next, details) => next && onSnapPointChange?.(next, details),
	);
	return (
		<DrawerScope value={{ overlay, modal, dismissible, snaps, snap, setSnap }}>
			{children}
		</DrawerScope>
	);
}

export function DrawerTrigger(props: DrawerTriggerProps) {
	return <OverlayTrigger overlay={useDrawer().overlay} {...props} />;
}

export function DrawerClose(props: DrawerCloseProps) {
	return <OverlayClose overlay={useDrawer().overlay} {...props} />;
}

export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
	return (
		<OverlayTitle
			overlay={useDrawer().overlay}
			className={cx("cv-dialog-title", className)}
			{...props}
		/>
	);
}

export function DrawerDescription({
	className,
	...props
}: DrawerDescriptionProps) {
	return (
		<OverlayDescription
			overlay={useDrawer().overlay}
			className={cx("cv-dialog-description", className)}
			{...props}
		/>
	);
}

const holdsItsOwnDrag =
	"input, textarea, select, [contenteditable], .cv-slider, [popover], dialog";

const startsSwipe = ({
	pointerType,
	target,
	currentTarget,
}: PointerEvent<HTMLElement>) => {
	const pressed = target as Element;
	const held = pressed.closest(holdsItsOwnDrag);
	return (
		pointerType !== "mouse" &&
		currentTarget.contains(pressed) &&
		(!held || held.contains(currentTarget))
	);
};

export function DrawerContent({
	side = "end",
	className,
	...props
}: DrawerContentProps) {
	const drawer = useDrawer();
	const { overlay, modal, snap } = drawer;
	const { open } = overlay;
	const content = useRef<HTMLDialogElement>(null);
	const latest = useLatest(drawer);

	const swipe = useMemo(() => {
		const vertical = side === "top" || side === "bottom";
		const sign = (element: HTMLElement) =>
			["bottom", "right"].includes(physical(side, isRtl(element))) ? 1 : -1;
		const measure = ({ offsetWidth, offsetHeight }: HTMLElement) => {
			const { snaps, snap = 1, dismissible } = latest.current;
			const full = vertical ? offsetHeight : offsetWidth;
			const points = snaps.length > 0 ? [...snaps] : [1];
			if (dismissible) points.unshift(0);
			const stops = points.map((point) => Math.round((point * full) / snap));
			return { points, stops, full };
		};
		let grabbed: ReturnType<typeof measure>;
		const paint = (element: HTMLElement, { x, y }: typeof still) => {
			const outward = (x + y) * sign(element);
			const { style } = element;
			style.setProperty("--drawer-grow", `${Math.max(0, -outward)}px`);
			style.setProperty(
				"--drawer-swipe",
				outward > 0 ? `${x}px ${y}px` : "0px 0px",
			);
		};
		return {
			paint,
			...createSwipe({
				starts: (event) => {
					grabbed = measure(event.currentTarget);
					return startsSwipe(event);
				},
				travel: ({ x, y }, element) => {
					const { stops, full } = grabbed;
					const outward = (vertical ? y : x) * sign(element);
					const by = Math.min(
						Math.max(outward, full - Math.max(...stops)),
						full - Math.min(...stops),
					);
					return vertical
						? { x: 0, y: by * sign(element) }
						: { x: by * sign(element), y: 0 };
				},
				paint,
				release: ({ currentTarget, nativeEvent }, by, speed) => {
					const { points, stops, full } = grabbed;
					const { snaps, overlay, setSnap } = latest.current;
					const inward = -sign(currentTarget);
					const stop = settle(stops, full, by * inward, speed * inward);
					const point = points[stops.indexOf(stop)];
					if (point) {
						if (snaps.length > 0) setSnap(point, "swipe", nativeEvent);
						paint(currentTarget, still);
						return;
					}
					overlay.change(false, "swipe", nativeEvent);
					requestAnimationFrame(() => {
						if (latest.current.overlay.open) paint(currentTarget, still);
					});
				},
			}),
		};
	}, [side, latest]);

	const { paint, ...handlers } = swipe;
	useLayoutEffect(() => {
		if (open && content.current) paint(content.current, still);
	}, [open, paint]);

	const own = {
		ref: content,
		className: cx("cv-drawer", className),
		"data-side": side,
		"data-snap": snap,
		style: { "--drawer-snap": snap } as CSSProperties,
		...handlers,
	};
	return (
		<ModalContent overlay={overlay} modal={modal} {...mergeProps(own, props)} />
	);
}

export function DrawerHandle({ className, ...props }: DrawerHandleProps) {
	const { snaps, snap, setSnap } = useDrawer();
	const name = cx("cv-drawer-handle", className);
	const count = snaps.length;
	if (count < 2) return <div className={name} aria-hidden="true" />;
	const at = snaps.indexOf(snap ?? 0);
	const own = {
		type: "button",
		className: name,
		"aria-label": "Resize",
		"aria-expanded": at === count - 1,
		onClick: ({ nativeEvent }: MouseEvent) =>
			setSnap(snaps[(at + 1) % count], "handle-press", nativeEvent),
		onKeyDown: (event: KeyboardEvent) => {
			const next = rovingIndex(event, count - 1 - at, count, { loop: false });
			if (next === undefined) return;
			event.preventDefault();
			setSnap(snaps[count - 1 - next], "step-key", event.nativeEvent);
		},
	};
	return <button {...mergeProps(own, props)} />;
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-drawer-header", className)} {...props} />;
}

export function DrawerBody({ className, ...props }: PartProps<"div">) {
	const { open } = useDrawer().overlay;
	const body = useRef<HTMLDivElement>(null);
	const [empty, setEmpty] = useState(false);
	useLayoutEffect(() => {
		if (open && body.current) setEmpty(tabbables(body.current).length === 0);
	});
	const own = {
		ref: body,
		tabIndex: empty ? 0 : undefined,
		className: cx("cv-drawer-body", className),
	};
	return <div {...mergeProps(own, props)} />;
}

export function DrawerActions({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-drawer-actions", className)} {...props} />;
}
