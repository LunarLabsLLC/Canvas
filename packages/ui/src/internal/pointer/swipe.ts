import type { PointerEvent } from "react";

const slop = 8;
export const flick = 0.3;
export const still = { x: 0, y: 0 };

type Travel = typeof still;
type Swiped = PointerEvent<HTMLElement>;

interface SwipeOptions {
	starts(event: Swiped): boolean;
	travel(by: Travel, element: HTMLElement): Travel;
	paint(element: HTMLElement, by: Travel): void;
	release(event: Swiped, by: number, speed: number): void;
}

export function createSwipe({ starts, travel, paint, release }: SwipeOptions) {
	let start: (Travel & { id: number; time: number }) | undefined;
	let axis: "x" | "y" | undefined;

	const moved = ({ clientX, clientY, currentTarget }: Swiped) =>
		travel(
			{ x: clientX - (start?.x ?? 0), y: clientY - (start?.y ?? 0) },
			currentTarget,
		);
	const end = ({ currentTarget }: Swiped) => {
		start = undefined;
		axis = undefined;
		delete currentTarget.dataset.swiping;
	};

	return {
		onPointerDown: (event: Swiped) => {
			if (axis) return;
			const { clientX: x, clientY: y, pointerId: id, timeStamp: time } = event;
			start = starts(event) ? { x, y, id, time } : undefined;
		},
		onPointerMove: (event: Swiped) => {
			const { currentTarget, pointerId } = event;
			if (!start || pointerId !== start.id) return;
			const { x, y } = moved(event);
			if (!axis) {
				if (Math.max(Math.abs(x), Math.abs(y)) < slop) return;
				axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
				currentTarget.setPointerCapture(pointerId);
				currentTarget.dataset.swiping = "";
			}
			paint(currentTarget, axis === "x" ? { x, y: 0 } : { x: 0, y });
		},
		onPointerUp: (event: Swiped) => {
			if (!start || event.pointerId !== start.id) return;
			const by = axis && moved(event)[axis];
			const speed = (by ?? 0) / (event.timeStamp - start.time);
			end(event);
			if (by !== undefined) release(event, by, speed);
		},
		onPointerCancel: (event: Swiped) => {
			if (!start || event.pointerId !== start.id) return;
			end(event);
			paint(event.currentTarget, still);
		},
	};
}

export function settle(
	stops: readonly number[],
	at: number,
	inward: number,
	speed: number,
) {
	if (speed < -flick) return stops.filter((stop) => stop < at).at(-1) ?? at;
	if (speed > flick) return stops.find((stop) => stop > at) ?? at;
	const landed = at + inward;
	return stops.reduce((best, stop) =>
		Math.abs(stop - landed) < Math.abs(best - landed) ? stop : best,
	);
}
