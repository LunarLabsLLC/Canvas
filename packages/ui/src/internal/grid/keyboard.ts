import type { KeyboardEvent } from "react";
import { rovingIndex } from "../focus/roving.js";

export interface Spot {
	row: number;
	cell: number;
}

export function nextSpot(
	event: KeyboardEvent<HTMLElement>,
	{ row, cell }: Spot,
	{ rows, cells, page }: { rows: number; cells: number; page: number },
): Spot | undefined {
	const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
	if ((ctrlKey || metaKey) && !altKey && !shiftKey) {
		if (key === "Home") return { row: 0, cell: 0 };
		if (key === "End") return { row: rows - 1, cell: cells - 1 };
	}
	if (altKey || ctrlKey || metaKey || shiftKey) return;
	const across = rovingIndex(event, cell, cells, {
		orientation: "horizontal",
		loop: false,
	});
	if (across !== undefined) return { row, cell: across };
	const step = { ArrowUp: -1, ArrowDown: 1, PageUp: -page, PageDown: page }[
		key
	];
	if (step === undefined) return;
	return { row: Math.max(0, Math.min(row + step, rows - 1)), cell };
}

const cellRoles = "[role=gridcell],[role=rowheader],[role=columnheader]";

export function spotOf(target: Element) {
	const element = target.closest<HTMLElement>(cellRoles);
	const row = element?.parentElement;
	const index = Number(row?.getAttribute("aria-rowindex") ?? 0);
	if (!element || !row || index < 1) return;
	return { element, row: index - 1, cell: [...row.children].indexOf(element) };
}

export const focusTarget = (cell: HTMLElement) =>
	cell.querySelector<HTMLElement>("[data-cell-focus]") ?? cell;
