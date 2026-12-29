import {
	type KeyboardEvent,
	type SyntheticEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { addLayer } from "../dismiss/layers.js";
import { rovingIndex } from "../focus/roving.js";

const indexOf = ({ target }: SyntheticEvent) => {
	const band = (target as Element).closest<HTMLElement>("[data-index]");
	return band ? Number(band.dataset.index) : undefined;
};

export function useInspect(count: number, start: number) {
	const plot = useRef<HTMLDivElement>(null);
	const [hovered, hover] = useState<number>();
	const [moved, move] = useState<number>();
	const [held, hold] = useState(false);
	const stop = Math.min(moved ?? start, count - 1);
	const wanted = hovered ?? (held ? stop : undefined);
	const active = wanted !== undefined && wanted < count ? wanted : undefined;
	const shown = active !== undefined;

	useLayoutEffect(() => {
		if (!shown || !plot.current) return;
		return addLayer({
			content: plot.current,
			dismiss: () => {
				hover(undefined);
				hold(false);
			},
		});
	}, [shown]);

	return {
		active,
		stop,
		handlers: {
			ref: plot,
			onPointerOver: (event: SyntheticEvent) => hover(indexOf(event)),
			onPointerLeave: () => hover(undefined),
			onFocus: (event: SyntheticEvent) => {
				move(indexOf(event));
				hold(true);
			},
			onBlur: () => hold(false),
			onKeyDown: (event: KeyboardEvent) => {
				const next = rovingIndex(event, stop, count, {
					orientation: "horizontal",
					loop: false,
				});
				if (next === undefined) return;
				event.preventDefault();
				hover(undefined);
				move(next);
				hold(true);
				plot.current
					?.querySelector<HTMLElement>(`[data-index="${next}"]`)
					?.focus({ preventScroll: true });
			},
		},
	};
}
