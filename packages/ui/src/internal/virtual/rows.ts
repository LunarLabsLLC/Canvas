import {
	type RefObject,
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";
import { useLatest } from "../state/latest.js";
import { type Span, spanOf } from "./span.js";

export function useVirtualRows(
	scroller: RefObject<HTMLElement | null>,
	sample: RefObject<HTMLElement | null>,
) {
	const [size, setSize] = useState(28);
	const [span, setSpan] = useState<Span>({ start: 0, end: 24 });
	const row = useLatest(size);
	const seen = useRef(0);

	const refresh = useCallback(() => {
		const element = scroller.current;
		if (!element) return;
		const { scrollTop, clientHeight } = element;
		const backwards = scrollTop < seen.current;
		seen.current = scrollTop;
		const next = spanOf(scrollTop, clientHeight, row.current, backwards);
		setSpan((now) =>
			now.start === next.start && now.end === next.end ? now : next,
		);
	}, [scroller, row]);

	useLayoutEffect(() => {
		const element = scroller.current;
		const line = sample.current;
		if (!element || !line) return;
		const measure = () => {
			row.current = line.offsetHeight || row.current;
			setSize(row.current);
			refresh();
		};
		const follow = () => flushSync(refresh);
		measure();
		const resized = new ResizeObserver(measure);
		resized.observe(element);
		resized.observe(line);
		element.addEventListener("scroll", follow, { passive: true });
		return () => {
			resized.disconnect();
			element.removeEventListener("scroll", follow);
		};
	}, [scroller, sample, row, refresh]);

	return { size, span, refresh };
}
