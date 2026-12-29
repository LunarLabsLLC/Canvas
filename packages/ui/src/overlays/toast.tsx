"use client";

import {
	type CSSProperties,
	type FocusEvent,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { useModalHost } from "../internal/dismiss/modal-host.js";
import { focusedIn } from "../internal/focus/target.js";
import { LiveRegion } from "../internal/live/region.js";
import { trackKeyboard } from "../internal/position/keyboard-inset.js";
import { mergeProps, mergeRefs } from "../internal/render/render-element.js";
import {
	ariaShortcut,
	matchesShortcut,
	useApple,
} from "../internal/shortcut/shortcut.js";
import { ToastItem } from "../internal/toast/item.js";
import {
	createToaster,
	type Toast,
	type ToastQueue,
} from "../internal/toast/toaster.js";
import { cx, type PartProps } from "../lib/props.js";

export type {
	Toast as ToastData,
	ToastAction,
	ToastDismissReason,
	ToastOptions,
	ToastType,
} from "../internal/toast/toaster.js";
export { createToaster };

export const toast = createToaster();

export type ToasterProps = Omit<PartProps<"section">, "children"> & {
	toaster?: ToastQueue;
	side?: "top" | "bottom";
	align?: "start" | "center" | "end";
	maxVisible?: number;
	expanded?: boolean;
	shortcut?: string | null;
	pauseOnHover?: boolean;
	pauseOnWindowBlur?: boolean;
	closeLabel?: string;
};

const none: readonly Toast[] = [];

export function Toaster({
	toaster = toast,
	side = "bottom",
	align = "end",
	maxVisible = 3,
	expanded: alwaysExpanded = false,
	shortcut = "F6",
	pauseOnHover = true,
	pauseOnWindowBlur = true,
	closeLabel = "Dismiss",
	className,
	style,
	ref,
	...props
}: ToasterProps) {
	const queue = useSyncExternalStore(
		toaster.subscribe,
		toaster.toasts,
		() => none,
	);
	const [seen, setSeen] = useState({ queue: none, maxVisible });
	const [leaving, setLeaving] = useState(none);
	const [heights, setHeights] = useState<Record<string, number>>({});
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [away, setAway] = useState(false);
	const [region, setRegion] = useState<HTMLElement | null>(null);
	const previous = useRef<HTMLElement>(null);
	const pressed = useRef(false);
	const apple = useApple();
	const host = useModalHost();

	const visible = queue.slice(0, maxVisible);
	const stays = ({ id }: Toast) => visible.some((other) => other.id === id);
	if (seen.queue !== queue || seen.maxVisible !== maxVisible) {
		setSeen({ queue, maxVisible });
		setLeaving(
			[...seen.queue.slice(0, seen.maxVisible), ...leaving].filter(
				(toast) => !stays(toast),
			),
		);
	}
	const shown = [...visible, ...leaving.filter((toast) => !stays(toast))].sort(
		(first, second) => second.order - first.order,
	);
	const present = shown.length > 0;
	const heightOf = ({ id }: Toast) => heights[id] ?? 0;
	const total = (toasts: readonly Toast[]) =>
		toasts.reduce((sum, toast) => sum + heightOf(toast), 0);

	useLayoutEffect(() => {
		if (!region) return;
		region.showPopover();
		const untrack = trackKeyboard(region);
		return () => {
			untrack();
			setHovered(false);
		};
	}, [region]);

	useLayoutEffect(() => {
		setFocused(queue.length > 0 && !!region && !!focusedIn(region));
	}, [region, queue]);

	useEffect(() => {
		const blur = () => setAway(true);
		const focus = () => setAway(false);
		window.addEventListener("blur", blur);
		window.addEventListener("focus", focus);
		return () => {
			window.removeEventListener("blur", blur);
			window.removeEventListener("focus", focus);
		};
	}, []);

	useEffect(() => {
		if (!shortcut) return;
		const jump = (event: KeyboardEvent) => {
			if (!region || !matchesShortcut(shortcut, event)) return;
			event.preventDefault();
			const inside = focusedIn(region);
			if (inside && previous.current?.isConnected) previous.current.focus();
			else if (inside) inside.blur();
			else region.querySelector<HTMLElement>(".cv-toast")?.focus();
		};
		document.addEventListener("keydown", jump);
		return () => document.removeEventListener("keydown", jump);
	}, [shortcut, region]);

	const handOver = (element: HTMLElement) => {
		if (!focusedIn(element)) return;
		const next = region?.querySelector<HTMLElement>(
			".cv-toast:not([data-ending-style])",
		);
		const target = pressed.current ? previous.current : next;
		(target ?? previous.current ?? next)?.focus();
		focusedIn(element)?.blur();
	};

	const spoken = (priority: Toast["priority"]) => (
		<LiveRegion priority={priority}>
			{visible
				.filter((toast) => toast.priority === priority)
				.map(({ id, version, title, description }) => (
					<div key={`${id}-${version}`}>
						{title} {description}
					</div>
				))}
		</LiveRegion>
	);
	const own = {
		"aria-label": "Notifications",
		"aria-keyshortcuts": shortcut ? ariaShortcut(shortcut, apple) : undefined,
		tabIndex: -1,
		popover: "manual",
		"data-side": side,
		"data-align": align,
		"data-expanded": alwaysExpanded || hovered || focused ? "" : undefined,
		style: {
			"--toast-count": visible.length,
			"--toast-front-height": `${total(visible.slice(0, 1))}px`,
			"--toast-stack-height": `${total(visible)}px`,
			...style,
		} as CSSProperties,
		onPointerEnter: () => setHovered(true),
		onPointerLeave: () => setHovered(false),
		onPointerDownCapture: () => {
			pressed.current = true;
		},
		onKeyDownCapture: () => {
			pressed.current = false;
		},
		onFocus: ({ relatedTarget, currentTarget }: FocusEvent) => {
			setFocused(true);
			if (relatedTarget && !currentTarget.contains(relatedTarget))
				previous.current = relatedTarget as HTMLElement;
		},
		onBlur: ({ relatedTarget, currentTarget }: FocusEvent) => {
			if (!currentTarget.contains(relatedTarget)) setFocused(false);
		},
	};
	const content = (
		<>
			{spoken("polite")}
			{spoken("assertive")}
			{present && (
				<section
					{...mergeProps(own, props)}
					ref={mergeRefs<HTMLElement>(setRegion, ref)}
					className={cx("cv-toasts", className)}
				>
					<ol>
						{shown.map((toast) => {
							const newer = visible.filter(({ order }) => order > toast.order);
							return (
								<ToastItem
									key={toast.id}
									toast={toast}
									toaster={toaster}
									leaving={!stays(toast)}
									paused={
										focused ||
										(pauseOnHover && hovered) ||
										(pauseOnWindowBlur && away)
									}
									expanded={alwaysExpanded || hovered || focused}
									side={side}
									index={newer.length}
									offset={total(newer)}
									height={heights[toast.id]}
									closeLabel={closeLabel}
									onMeasure={(id, height) =>
										setHeights((all) =>
											all[id] === height ? all : { ...all, [id]: height },
										)
									}
									onLeave={handOver}
									onGone={(id) =>
										setLeaving((all) => all.filter((other) => other.id !== id))
									}
								/>
							);
						})}
					</ol>
				</section>
			)}
		</>
	);
	return host ? createPortal(content, host) : content;
}
