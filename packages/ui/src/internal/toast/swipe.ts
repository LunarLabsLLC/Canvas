import type { PointerEvent } from "react";

const slop = 8;
const distance = 40;
const flick = 0.3;

export function createSwipe(
	edge: "top" | "bottom",
	dismiss: (event: Event) => void,
) {
	let start: { x: number; y: number; time: number } | undefined;
	let axis: "x" | "y" | undefined;

	const travel = ({ clientX, clientY }: PointerEvent) => {
		const x = clientX - (start?.x ?? 0);
		const y = clientY - (start?.y ?? 0);
		const outward = edge === "bottom" ? Math.max(0, y) : Math.min(0, y);
		return { x, y: outward };
	};
	const paint = ({ style }: HTMLElement, x = 0, y = 0) => {
		style.setProperty("--toast-swipe-x", `${x}px`);
		style.setProperty("--toast-swipe-y", `${y}px`);
	};

	return {
		onPointerDown: ({
			button,
			target,
			clientX,
			clientY,
			timeStamp,
		}: PointerEvent<HTMLElement>) => {
			axis = undefined;
			start =
				button === 0 && !(target as Element).closest("a, button")
					? { x: clientX, y: clientY, time: timeStamp }
					: undefined;
		},
		onPointerMove: (event: PointerEvent<HTMLElement>) => {
			if (!start) return;
			const { currentTarget: toast, pointerId } = event;
			const { x, y } = travel(event);
			if (!axis) {
				if (Math.max(Math.abs(x), Math.abs(y)) < slop) return;
				axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
				toast.setPointerCapture(pointerId);
				toast.dataset.swiping = "";
			}
			paint(toast, axis === "x" ? x : 0, axis === "y" ? y : 0);
		},
		onPointerUp: (event: PointerEvent<HTMLElement>) => {
			if (!start || !axis) return;
			const moved = Math.abs(travel(event)[axis]);
			const speed = moved / (event.timeStamp - start.time);
			start = undefined;
			delete event.currentTarget.dataset.swiping;
			if (moved > distance || speed > flick) dismiss(event.nativeEvent);
			else paint(event.currentTarget);
		},
		onPointerCancel: ({ currentTarget }: PointerEvent<HTMLElement>) => {
			start = undefined;
			delete currentTarget.dataset.swiping;
			paint(currentTarget);
		},
	};
}
