import { type RefObject, useLayoutEffect, useState } from "react";
import { useLatest } from "../state/latest.js";

export function afterAnimations(
	elements: readonly (HTMLElement | null)[],
	done: () => void,
) {
	const running = elements.flatMap((element) => element?.getAnimations() ?? []);
	let waiting = true;
	if (running.length === 0) done();
	else
		Promise.allSettled(running.map(({ finished }) => finished)).then(() => {
			if (waiting) done();
		});
	return () => {
		waiting = false;
	};
}

export function usePresence(
	open: boolean,
	...elements: RefObject<HTMLElement | null>[]
) {
	const [mounted, setMounted] = useState(open);
	const leaving = useLatest(elements);
	if (open && !mounted) setMounted(true);
	useLayoutEffect(() => {
		if (open || !mounted) return;
		return afterAnimations(
			leaving.current.map(({ current }) => current),
			() => setMounted(false),
		);
	}, [open, mounted, leaving]);
	return mounted;
}

export function playEntrance(elements: HTMLElement[], place: () => void) {
	const transitions = elements.map(({ style }) => style.transition);
	for (const { style } of elements) style.transition = "none";
	place();
	for (const { dataset } of elements) dataset.startingStyle = "";
	elements[0]?.getBoundingClientRect();
	for (const [index, { dataset, style }] of elements.entries()) {
		style.transition = transitions[index] ?? "";
		delete dataset.startingStyle;
	}
}
