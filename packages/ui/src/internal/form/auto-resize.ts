import { type RefObject, useLayoutEffect } from "react";
import { useFormEvent } from "./events.js";

function fit(area: HTMLTextAreaElement) {
	const { style } = area;
	style.blockSize = "auto";
	const borders = area.offsetHeight - area.clientHeight;
	style.blockSize = `${area.scrollHeight + borders}px`;
}

export function useAutoResize(
	field: RefObject<HTMLTextAreaElement | null>,
	enabled: boolean,
	value?: string,
) {
	useLayoutEffect(() => {
		const area = field.current;
		if (!enabled || !area || CSS.supports("field-sizing: content")) return;
		fit(area);
		let width = area.offsetWidth;
		const resized = new ResizeObserver(() => {
			if (area.offsetWidth === width) return;
			width = area.offsetWidth;
			fit(area);
		});
		const onInput = () => fit(area);
		resized.observe(area);
		area.addEventListener("input", onInput);
		return () => {
			resized.disconnect();
			area.removeEventListener("input", onInput);
			area.style.blockSize = "";
		};
	}, [field, enabled]);

	useLayoutEffect(() => {
		if (value !== undefined && field.current?.style.blockSize)
			fit(field.current);
	}, [field, value]);

	useFormEvent("reset", field, () =>
		requestAnimationFrame(() => {
			if (field.current?.style.blockSize) fit(field.current);
		}),
	);
}
