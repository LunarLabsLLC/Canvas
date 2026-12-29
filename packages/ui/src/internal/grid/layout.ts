import type { CSSProperties } from "react";
import type { Column } from "../table/columns.js";

export type Pinned = "start" | "end";

export interface GridColumn<Row> extends Column<Row> {
	width?: number;
	minWidth?: number;
	maxWidth?: number;
	pinned?: Pinned;
	sortable?: boolean;
	filterable?: boolean;
	editable?: boolean | ((row: Row) => boolean);
	getValue?: (row: Row) => string;
}

export type ColumnWidths = Readonly<Record<string, number>>;
export type ColumnPins = Readonly<Record<string, Pinned | null>>;

const usual = 160;
const least = 64;
export const boxWidth = 40;

export const as = (role: string) => ({ role });

export const rowAt = (index: number) => ({
	role: "row",
	className: "cv-data-grid-row",
	"aria-rowindex": index + 1,
});

export function arrange<Row>(
	columns: readonly GridColumn<Row>[],
	order: readonly string[],
	pins: ColumnPins = {},
	hidden: readonly string[] = [],
) {
	const place = ({ id }: GridColumn<Row>) => {
		const index = order.indexOf(id);
		return index < 0 ? order.length : index;
	};
	const ordered = columns
		.filter(({ id }) => !hidden.includes(id))
		.map((column) => {
			const pinned = pins[column.id];
			return pinned === undefined
				? column
				: { ...column, pinned: pinned ?? undefined };
		})
		.sort((one, two) => place(one) - place(two));
	const group = (pinned?: Pinned) =>
		ordered.filter((column) => column.pinned === pinned);
	return [...group("start"), ...group(), ...group("end")];
}

export function moveColumn<Row>(
	arranged: readonly GridColumn<Row>[],
	from: number,
	to: number,
) {
	const [moved, target] = [arranged[from], arranged[to]];
	if (!moved || !target || from === to || moved.pinned !== target.pinned)
		return;
	const rest = arranged.filter((column) => column !== moved);
	return [...rest.slice(0, to), moved, ...rest.slice(to)].map(({ id }) => id);
}

export const clampWidth = <Row>(
	{ minWidth = least, maxWidth = Number.POSITIVE_INFINITY }: GridColumn<Row>,
	width: number,
) => Math.round(Math.max(minWidth, Math.min(width, maxWidth)));

export const pinStyle = (
	pinned: Pinned | undefined,
	index: number,
): CSSProperties | undefined => {
	if (!pinned) return;
	const offset = `var(--pin-${index})`;
	return pinned === "start"
		? { insetInlineStart: offset }
		: { insetInlineEnd: offset };
};

export function measureColumns<Row>(
	arranged: readonly GridColumn<Row>[],
	widths: ColumnWidths,
	selectable: boolean,
) {
	const lead = selectable ? boxWidth : 0;
	const pins: Record<string, string> = {};
	const sizes = arranged.map((column) => {
		const width = widths[column.id] ?? column.width;
		return {
			width: width ?? Math.max(usual, column.minWidth ?? 0),
			fixed: width !== undefined || column.pinned !== undefined,
		};
	});
	const pin = (pinned: Pinned, from: number) =>
		(pinned === "start"
			? [...arranged.keys()]
			: [...arranged.keys()].reverse()
		).reduce((offset, index) => {
			if (arranged[index]?.pinned !== pinned) return offset;
			pins[`--pin-${index}`] = `${offset}px`;
			return offset + (sizes[index]?.width ?? 0);
		}, from);
	const start = pin("start", lead);
	const end = pin("end", 0);
	const tracks = sizes.map(({ width, fixed }) =>
		fixed ? `${width}px` : `minmax(${width}px, 1fr)`,
	);
	const total = sizes.reduce((sum, { width }) => sum + width, lead);
	return {
		start,
		end,
		style: {
			...pins,
			"--grid-columns": [...(lead ? [`${lead}px`] : []), ...tracks].join(" "),
			"--grid-width": `${total}px`,
			"--pinned-start": `${start}px`,
			"--pinned-end": `${end}px`,
		} as CSSProperties,
	};
}
