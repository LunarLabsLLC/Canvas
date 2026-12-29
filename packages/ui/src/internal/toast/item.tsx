import {
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	useLayoutEffect,
	useMemo,
	useRef,
} from "react";
import { createSwipe, flick, still } from "../pointer/swipe.js";
import { afterAnimations, playEntrance } from "../presence/presence.js";
import { useLatest } from "../state/latest.js";
import { Countdown } from "./timer.js";
import type { Toast, ToastQueue } from "./toaster.js";

const swipeDistance = 40;

const paintSwipe = ({ style }: HTMLElement, { x, y }: typeof still) => {
	style.setProperty("--toast-swipe-x", `${x}px`);
	style.setProperty("--toast-swipe-y", `${y}px`);
};

export interface ToastItemProps {
	toast: Toast;
	toaster: ToastQueue;
	leaving: boolean;
	paused: boolean;
	expanded: boolean;
	side: "top" | "bottom";
	index: number;
	offset: number;
	height: number | undefined;
	closeLabel: string;
	onMeasure(id: string, height: number): void;
	onLeave(toast: HTMLElement): void;
	onGone(id: string): void;
}

export function ToastItem({
	toast,
	toaster,
	leaving,
	paused,
	expanded,
	side,
	index,
	offset,
	height,
	closeLabel,
	onMeasure,
	onLeave,
	onGone,
}: ToastItemProps) {
	const { id, version, type, title, description, action, duration } = toast;
	const item = useRef<HTMLLIElement>(null);
	const latest = useLatest({ onMeasure, onLeave, onGone });
	const swipe = useMemo(
		() =>
			createSwipe({
				starts: ({ button, target }) =>
					button === 0 && !(target as Element).closest("a, button"),
				travel: ({ x, y }) => ({
					x,
					y: side === "bottom" ? Math.max(0, y) : Math.min(0, y),
				}),
				paint: paintSwipe,
				release: ({ currentTarget, nativeEvent }, by, speed) => {
					if (Math.abs(by) > swipeDistance || Math.abs(speed) > flick)
						toaster.close(id, "swipe", nativeEvent);
					else paintSwipe(currentTarget, still);
				},
			}),
		[side, toaster, id],
	);

	useLayoutEffect(() => {
		const element = item.current;
		const content = element?.querySelector(".cv-toast-content");
		if (!element || !content) return;
		const measure = () => {
			element.style.blockSize = "auto";
			latest.current.onMeasure(id, element.offsetHeight);
			element.style.blockSize = "";
		};
		playEntrance([element], measure);
		const resized = new ResizeObserver(measure);
		resized.observe(content);
		return () => resized.disconnect();
	}, [id, latest]);

	useLayoutEffect(() => {
		const element = item.current;
		if (!leaving || !element) return;
		latest.current.onLeave(element);
		return afterAnimations([element], () => latest.current.onGone(id));
	}, [leaving, id, latest]);

	const act = ({ nativeEvent }: MouseEvent) => {
		const result = action?.onAction?.(nativeEvent);
		if (action?.dismiss === false) return;
		const close = () => toaster.close(id, "action", nativeEvent);
		if (result instanceof Promise) result.then(close);
		else close();
	};
	const actionProps = {
		className: "cv-button cv-button--secondary cv-button--sm",
		onClick: act,
		children: action?.label,
	};

	const own = {
		ref: item,
		className: "cv-toast",
		tabIndex: 0,
		"data-type": type,
		"data-front": index === 0 ? "" : undefined,
		"data-expanded": expanded ? "" : undefined,
		"data-ending-style": leaving ? "" : undefined,
		style: {
			"--toast-index": index,
			"--toast-offset": `${offset}px`,
			"--toast-height": height === undefined ? "auto" : `${height}px`,
		} as CSSProperties,
		onKeyDown: (event: KeyboardEvent) => {
			if (event.key !== "Escape" || toast.dismissible === false) return;
			event.preventDefault();
			toaster.close(id, "escape-key", event.nativeEvent);
		},
		...(toast.dismissible !== false && swipe),
	};

	return (
		<li {...own}>
			<Countdown
				key={version}
				duration={duration}
				paused={paused || leaving}
				onEnd={() => toaster.close(id, "timeout")}
			/>
			{type === "loading" && <span className="cv-spinner" aria-hidden="true" />}
			{type !== "loading" && type !== "default" && (
				<span className={`cv-glyph cv-glyph--${type}`} aria-hidden="true" />
			)}
			<div className="cv-toast-content">
				{title && <div className="cv-toast-title">{title}</div>}
				{description && (
					<div className="cv-toast-description">{description}</div>
				)}
			</div>
			{action &&
				(action.href ? (
					<a href={action.href} {...actionProps} />
				) : (
					<button type="button" {...actionProps} />
				))}
			<button
				type="button"
				aria-label={closeLabel}
				className="cv-button cv-button--ghost cv-button--sm cv-button--icon"
				onClick={({ nativeEvent }) =>
					toaster.close(id, "close-press", nativeEvent)
				}
			>
				<span className="cv-glyph cv-glyph--close" aria-hidden="true" />
			</button>
		</li>
	);
}
