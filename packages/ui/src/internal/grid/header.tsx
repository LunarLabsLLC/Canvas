import { type PointerEvent, useRef } from "react";
import { isRtl } from "../focus/roving.js";
import type { Sort } from "../table/columns.js";
import { type GridColumn, pinStyle } from "./layout.js";

const slack = 4;
const shortcuts =
	"Shift+ArrowLeft Shift+ArrowRight Alt+ArrowLeft Alt+ArrowRight";

export function HeaderCell<Row>({
	column,
	index,
	active,
	sort,
	drop,
	dragged,
	onSort,
	onResize,
	onDrag,
	onDrop,
}: {
	column: GridColumn<Row>;
	index: number;
	active: boolean;
	sort?: Sort["direction"];
	drop?: "before" | "after";
	dragged: boolean;
	onSort(event: Event): void;
	onResize(width: number, event: Event): void;
	onDrag(x: number): void;
	onDrop(event?: Event): void;
}) {
	const press = useRef<{ x: number; width?: number; moved: boolean }>(null);
	const { header, align, pinned, sortable } = column;

	const onPointerDown = (event: PointerEvent<HTMLElement>) => {
		const { button, clientX, currentTarget, pointerId, pointerType } = event;
		const resizer = (event.target as Element).closest(".cv-data-grid-resizer");
		if (button !== 0 || (!resizer && pointerType === "touch")) return;
		press.current = {
			x: clientX,
			width: resizer ? currentTarget.offsetWidth : undefined,
			moved: false,
		};
		if (resizer) currentTarget.setPointerCapture(pointerId);
	};
	const onPointerMove = (event: PointerEvent<HTMLElement>) => {
		const held = press.current;
		if (!held) return;
		const { clientX, currentTarget, nativeEvent, pointerId } = event;
		const travel = clientX - held.x;
		if (held.width !== undefined) {
			const flipped = isRtl(currentTarget) !== (pinned === "end");
			onResize(held.width + (flipped ? -travel : travel), nativeEvent);
		} else if (held.moved || Math.abs(travel) > slack) {
			if (!held.moved) currentTarget.setPointerCapture(pointerId);
			held.moved = true;
			onDrag(clientX);
		}
	};
	const release = (event?: Event) => {
		if (press.current?.moved) onDrop(event);
		press.current = null;
	};

	const stop = {
		tabIndex: active ? 0 : -1,
		"aria-keyshortcuts": shortcuts,
	};
	const own = {
		role: "columnheader",
		className: "cv-data-grid-cell",
		style: pinStyle(pinned, index),
		"aria-sort": sort,
		"data-align": align,
		"data-pinned": pinned,
		"data-drop": drop,
		"data-dragged": dragged ? "" : undefined,
		onPointerDown,
		onPointerMove,
		onPointerUp: ({ nativeEvent }: PointerEvent) => release(nativeEvent),
		onPointerCancel: () => release(),
		...(!sortable && stop),
	};
	return (
		<div {...own}>
			{sortable ? (
				<button
					type="button"
					className="cv-table-sort"
					data-cell-focus=""
					{...stop}
					onClick={({ nativeEvent }) => onSort(nativeEvent)}
				>
					{header}
				</button>
			) : (
				header
			)}
			<span className="cv-data-grid-resizer" aria-hidden="true" />
		</div>
	);
}
