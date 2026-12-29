import { useEffect, useRef } from "react";
import { useLatest } from "../state/latest.js";

export function useIntent<Reason extends string>(
	change: (open: boolean, reason: Reason, event: Event) => unknown,
) {
	const latest = useLatest(change);
	const stop = useRef(() => {});
	useEffect(() => () => stop.current(), []);

	const cancel = () => stop.current();
	const now = (open: boolean, reason: Reason, event: Event) => {
		cancel();
		latest.current(open, reason, event);
	};
	const later = (
		open: boolean,
		reason: Reason,
		event: Event,
		wait: number,
		holds?: (event: PointerEvent) => boolean,
	) => {
		cancel();
		const run = () => now(open, reason, event);
		let timer = setTimeout(run, wait);
		const onPointerMove = (moved: PointerEvent) => {
			if (!holds?.(moved)) return;
			clearTimeout(timer);
			timer = setTimeout(run, wait);
		};
		document.addEventListener("pointermove", onPointerMove);
		stop.current = () => {
			clearTimeout(timer);
			document.removeEventListener("pointermove", onPointerMove);
		};
	};
	return { cancel, now, later };
}
