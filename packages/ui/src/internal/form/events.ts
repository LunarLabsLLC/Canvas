import { type RefObject, useEffect, useRef } from "react";
import { useLatest } from "../state/latest.js";

export function useFormEvent(
	type: "reset" | "submit",
	control: RefObject<HTMLElement | null>,
	handle: (event: Event) => void,
) {
	const latest = useLatest(handle);
	useEffect(() => {
		const listen = (event: Event) => {
			const element = control.current as HTMLInputElement | null;
			const form = element?.form ?? element?.closest("form");
			if (form && form === event.target) latest.current(event);
		};
		document.addEventListener(type, listen);
		return () => document.removeEventListener(type, listen);
	}, [type, control, latest]);
}

export function useRevalidation(
	input: RefObject<HTMLInputElement | null>,
	value: unknown,
) {
	const known = useRef(value);
	useEffect(() => {
		if (Object.is(known.current, value)) return;
		known.current = value;
		input.current?.dispatchEvent(new Event("input", { bubbles: true }));
	}, [input, value]);
}
