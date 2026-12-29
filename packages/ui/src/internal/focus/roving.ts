import type { KeyboardEvent } from "react";

export interface RovingOptions {
	orientation?: "horizontal" | "vertical";
	loop?: boolean;
}

export const isRtl = (element: Element) =>
	getComputedStyle(element).direction === "rtl";

export function rovingIndex(
	event: Pick<
		KeyboardEvent<Element>,
		"key" | "currentTarget" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey"
	>,
	current: number,
	count: number,
	{ orientation = "vertical", loop = true }: RovingOptions = {},
): number | undefined {
	if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
	if (event.key === "Home") return 0;
	if (event.key === "End") return count - 1;
	const keys =
		orientation === "vertical"
			? ["ArrowUp", "ArrowDown"]
			: ["ArrowLeft", "ArrowRight"];
	if (orientation === "horizontal" && isRtl(event.currentTarget))
		keys.reverse();
	const direction = keys.indexOf(event.key);
	if (direction < 0) return;
	if (current < 0) return direction ? 0 : count - 1;
	const next = current + (direction ? 1 : -1);
	return loop ? (next + count) % count : Math.min(Math.max(next, 0), count - 1);
}
