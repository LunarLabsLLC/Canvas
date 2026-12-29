import { type RefObject, useLayoutEffect, useState } from "react";

export function useOverflow(scroller: RefObject<HTMLElement | null>) {
	const [scrolls, setScrolls] = useState(false);
	useLayoutEffect(() => {
		const element = scroller.current;
		const frame = element?.parentElement;
		if (!element || !frame) return;
		const measure = () => {
			const across = element.scrollWidth - element.clientWidth;
			const down = element.scrollHeight - element.clientHeight;
			const at = Math.abs(element.scrollLeft);
			frame.toggleAttribute("data-overflow-start", at > 1);
			frame.toggleAttribute("data-overflow-end", across - at > 1);
			setScrolls(across > 1 || down > 1);
		};
		measure();
		const resized = new ResizeObserver(measure);
		resized.observe(element);
		for (const child of element.children) resized.observe(child);
		element.addEventListener("scroll", measure, { passive: true });
		return () => {
			resized.disconnect();
			element.removeEventListener("scroll", measure);
		};
	}, [scroller]);
	return scrolls;
}
