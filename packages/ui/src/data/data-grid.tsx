"use client";

import {
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Skeleton } from "../foundations/skeleton.js";
import { isRtl } from "../internal/focus/roving.js";
import { focusables } from "../internal/focus/tabbable.js";
import { HeaderCell } from "../internal/grid/header.js";
import { focusTarget, nextSpot, spotOf } from "../internal/grid/keyboard.js";
import {
	arrange,
	as,
	type ColumnWidths,
	clampWidth,
	type GridColumn,
	measureColumns,
	moveColumn,
	pinStyle,
	rowAt,
} from "../internal/grid/layout.js";
import {
	type Editing,
	GridRow,
	type RowActions,
	textOf,
} from "../internal/grid/row.js";
import { useOverflow } from "../internal/scroll/overflow.js";
import {
	type ChangeDetails,
	type ChangeHandler,
	createDetails,
	useControlled,
} from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { nextSort, type Sort } from "../internal/table/columns.js";
import { TableFrame } from "../internal/table/frame.js";
import {
	allSelected,
	nothing,
	type Selection,
	withSelected,
} from "../internal/table/selection.js";
import { useVirtualRows } from "../internal/virtual/rows.js";
import { linesIn } from "../internal/virtual/span.js";
import { cx, type PartProps } from "../lib/props.js";

export type DataGridColumn<Row> = GridColumn<Row>;
export type DataGridColumnWidths = ColumnWidths;
export type DataGridFilters = Readonly<Record<string, string>>;
export type DataGridSelection = Selection;
export type DataGridSort = Sort;

export interface DataGridEdit<Row> {
	row: Row;
	rowId: string;
	column: string;
	value: string;
}

const words = {
	loading: "Loading rows",
	select: "Select",
	selectAll: "Select all rows",
	filter: "Filter",
	moved: (header: string, position: number, count: number) =>
		`${header}, column ${position} of ${count}`,
	resized: (header: string, width: number) => `${header}, ${width} pixels wide`,
};

type LayoutReason = "drag" | "step-key";

export type DataGridProps<Row> = Omit<PartProps<"div">, "children" | "role"> & {
	columns: readonly DataGridColumn<Row>[];
	rows: readonly Row[];
	getRowId: (row: Row) => string;
	rowHeader?: string;
	sort?: DataGridSort | null;
	defaultSort?: DataGridSort | null;
	onSortChange?: ChangeHandler<DataGridSort | null, "header-press">;
	filters?: DataGridFilters;
	defaultFilters?: DataGridFilters;
	onFiltersChange?: ChangeHandler<DataGridFilters, "input-change">;
	selectable?: boolean;
	selection?: DataGridSelection;
	defaultSelection?: DataGridSelection;
	onSelectionChange?: ChangeHandler<
		DataGridSelection,
		"item-press" | "select-all"
	>;
	columnOrder?: readonly string[];
	defaultColumnOrder?: readonly string[];
	onColumnOrderChange?: ChangeHandler<readonly string[], LayoutReason>;
	columnWidths?: DataGridColumnWidths;
	defaultColumnWidths?: DataGridColumnWidths;
	onColumnWidthsChange?: ChangeHandler<DataGridColumnWidths, LayoutReason>;
	onCellEdit?: (
		edit: DataGridEdit<Row>,
		details: ChangeDetails<"commit-key" | "focus-out">,
	) => void;
	loading?: boolean;
	empty?: ReactNode;
	labels?: Partial<typeof words>;
};

interface Active {
	row: number;
	column?: string;
	editing?: Editing;
}

const nudge = 16;
const edge = 24;
const boxes = "";
const unordered: readonly string[] = [];
const unset = {};
const placeholders = [0, 1, 2, 3, 4];

export function DataGrid<Row>({
	columns,
	rows,
	getRowId,
	rowHeader = columns[0]?.id,
	sort: controlledSort,
	defaultSort = null,
	onSortChange,
	filters: controlledFilters,
	defaultFilters = unset,
	onFiltersChange,
	selectable = false,
	selection: controlledSelection,
	defaultSelection = nothing,
	onSelectionChange,
	columnOrder,
	defaultColumnOrder = unordered,
	onColumnOrderChange,
	columnWidths,
	defaultColumnWidths = unset,
	onColumnWidthsChange,
	onCellEdit,
	loading = false,
	empty = "No rows",
	labels,
	className,
	style,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	...props
}: DataGridProps<Row>) {
	const id = useId();
	const grid = useRef<HTMLDivElement>(null);
	const header = useRef<HTMLDivElement>(null);
	const holds = useRef(false);
	const anchor = useRef<string>(undefined);
	const text = { ...words, ...labels };
	const [message, announce] = useState("");
	const [drop, setDrop] = useState<{ from: number; to: number }>();
	const [active, setActive] = useState<Active>({ row: 0 });
	const [sort, changeSort] = useControlled(
		controlledSort,
		defaultSort,
		onSortChange,
	);
	const [filters, changeFilters] = useControlled(
		controlledFilters,
		defaultFilters,
		onFiltersChange,
	);
	const [selection, select] = useControlled(
		controlledSelection,
		defaultSelection,
		onSelectionChange,
	);
	const [order, changeOrder] = useControlled(
		columnOrder,
		defaultColumnOrder,
		onColumnOrderChange,
	);
	const [widths, changeWidths] = useControlled(
		columnWidths,
		defaultColumnWidths,
		onColumnWidthsChange,
	);

	useOverflow(grid);
	const { size, span, refresh } = useVirtualRows(grid, header);
	const arranged = useMemo(() => arrange(columns, order), [columns, order]);
	const layout = measureColumns(arranged, widths, selectable);
	const ids = useMemo(
		() => (selectable ? rows.map((row) => getRowId(row)) : []),
		[rows, getRowId, selectable],
	);
	const every = useMemo(() => allSelected(ids, selection), [ids, selection]);

	const filtered = columns.some(({ filterable }) => filterable);
	const lead = filtered ? 2 : 1;
	const cells = [
		...(selectable ? [boxes] : []),
		...arranged.map((column) => column.id),
	];
	const at = {
		row: Math.min(active.row, lead + rows.length - 1),
		cell: Math.max(0, cells.indexOf(active.column ?? "")),
	};
	const held = at.row - lead;
	const lines = linesIn(span, rows.length, held);
	const shift = Number(selectable);
	const stopAt = (row: number, cell: number) =>
		at.row === row && at.cell === cell;

	useLayoutEffect(() => {
		const line = grid.current?.querySelector(`[aria-rowindex="${at.row + 1}"]`);
		const cell = line?.children[at.cell] as HTMLElement | undefined;
		if (!holds.current || !cell || cell.contains(document.activeElement))
			return;
		focusTarget(cell).focus({ preventScroll: true });
		cell.scrollIntoView({ block: "nearest", inline: "nearest" });
		refresh();
	});

	const settle = (editing?: Editing) =>
		setActive((now) => ({ ...now, editing }));

	const actions = useLatest<RowActions>({
		toggle(line, event) {
			const key = ids[line];
			if (key === undefined) return;
			const ranged = (event as PointerEvent).shiftKey && anchor.current;
			const from = ranged ? ids.indexOf(ranged) : line;
			const start = from < 0 ? line : from;
			const range = ids.slice(Math.min(start, line), Math.max(start, line) + 1);
			anchor.current = key;
			select(
				withSelected(selection, range, !selection.has(key)),
				"item-press",
				event,
			);
		},
		commit(value, reason, event) {
			const row = rows[held];
			const column = arranged[at.cell - shift];
			if (row === undefined || !column) return;
			const details = createDetails(reason, event);
			if (value !== textOf(row, column))
				onCellEdit?.(
					{ row, rowId: getRowId(row), column: column.id, value },
					details,
				);
			settle(details.canceled ? "refused" : undefined);
		},
		cancel: () => settle(),
	});

	const selectEvery = (event: Event) =>
		select(withSelected(selection, ids, every !== true), "select-all", event);

	const resize = (
		column: DataGridColumn<Row>,
		wanted: number,
		reason: LayoutReason,
		event: Event,
	) => {
		const width = clampWidth(column, wanted);
		if (width !== widths[column.id])
			changeWidths({ ...widths, [column.id]: width }, reason, event);
		return width;
	};

	const move = (
		from: number,
		to: number,
		reason: LayoutReason,
		event: Event,
	) => {
		const next = moveColumn(arranged, from, to);
		if (next) changeOrder(next, reason, event);
		return next !== undefined;
	};

	const adjust = (event: KeyboardEvent, cell: number, element: HTMLElement) => {
		const column = arranged[cell - shift];
		const side = ["ArrowLeft", "ArrowRight"].indexOf(event.key);
		const plain = !event.ctrlKey && !event.metaKey;
		if (!column || side < 0 || !plain || event.altKey === event.shiftKey)
			return false;
		event.preventDefault();
		const step = (side === 1) === isRtl(element) ? -1 : 1;
		const index = cell - shift;
		if (event.altKey) {
			const wanted = element.offsetWidth + step * nudge;
			const width = resize(column, wanted, "step-key", event.nativeEvent);
			announce(text.resized(column.header, width));
		} else if (move(index, index + step, "step-key", event.nativeEvent))
			announce(
				text.moved(column.header, cell + step + 1 - shift, arranged.length),
			);
		return true;
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const target = event.target as HTMLElement;
		const spot = spotOf(target);
		if (!spot || !event.currentTarget.contains(target)) return;
		if (event.defaultPrevented) return;
		const { key, ctrlKey, metaKey, altKey, shiftKey } = event;
		const { element, row, cell } = spot;
		const home = focusTarget(element);
		if (target !== home) {
			if (key !== "Escape") return;
			event.preventDefault();
			home.focus();
			return;
		}
		if (row === 0 && adjust(event, cell, element)) return;
		const page = Math.floor(event.currentTarget.clientHeight / size) - lead - 1;
		const next = nextSpot(event, spot, {
			rows: lead + rows.length,
			cells: cells.length,
			page: Math.max(1, page),
		});
		if (next) {
			event.preventDefault();
			if (next.row === 0 && (row > 0 || ctrlKey || metaKey))
				event.currentTarget.scrollTop = 0;
			setActive({ row: next.row, column: cells[next.cell] });
			return;
		}
		if (selectable && (ctrlKey || metaKey) && key.toLowerCase() === "a") {
			event.preventDefault();
			select(
				withSelected(selection, ids, true),
				"select-all",
				event.nativeEvent,
			);
			return;
		}
		if (home !== element || ctrlKey || metaKey || altKey) return;
		if (key === " ") {
			event.preventDefault();
			const line = ids[row - lead];
			if (shiftKey && line !== undefined)
				select(
					withSelected(selection, [line], !selection.has(line)),
					"item-press",
					event.nativeEvent,
				);
		} else if (key === "Enter" || key === "F2") {
			event.preventDefault();
			if (!edit(row, cell)) focusables(element)[0]?.focus();
		}
	};

	const edit = (row: number, cell: number) => {
		const data = rows[row - lead];
		const column = arranged[cell - shift];
		if (data === undefined || !column?.editable) return false;
		const { editable } = column;
		if (typeof editable === "function" && !editable(data)) return false;
		setActive({ row, column: column.id, editing: "open" });
		return true;
	};

	const onFocus = ({ currentTarget, target }: FocusEvent<HTMLDivElement>) => {
		const spot = currentTarget.contains(target) ? spotOf(target) : undefined;
		if (!spot) return;
		holds.current = true;
		if (!stopAt(spot.row, spot.cell))
			setActive({ row: spot.row, column: cells[spot.cell] });
	};

	const drag = (from: number, x: number) => {
		const line = header.current;
		if (!line) return;
		const to = arranged.findIndex((column, index) => {
			const box = line.children[index + shift]?.getBoundingClientRect();
			return (
				box &&
				column.pinned === arranged[from]?.pinned &&
				x >= box.left &&
				x < box.right
			);
		});
		if (to >= 0 && to !== drop?.to) setDrop({ from, to });
		const view = grid.current?.getBoundingClientRect();
		if (view && x < view.left + edge) grid.current?.scrollBy(-nudge, 0);
		if (view && x > view.right - edge) grid.current?.scrollBy(nudge, 0);
	};

	const status = rows.length === 0 && (
		<div className="cv-data-grid-status">
			{loading ? placeholders.map((line) => <Skeleton key={line} />) : empty}
		</div>
	);

	const frame = {
		loading: loading ? text.loading : undefined,
		message,
		className: cx("cv-data-grid", className),
		style: { ...layout.style, ...style },
	};
	const own = {
		ref: grid,
		role: "grid",
		className: "cv-data-grid-scroll",
		style: {
			scrollPaddingBlockStart: size * lead,
			scrollPaddingInline: `${layout.start}px ${layout.end}px`,
		},
		"aria-label": label,
		"aria-labelledby": labelledBy,
		"aria-rowcount": lead + rows.length,
		"aria-multiselectable": selectable || undefined,
		"aria-busy": loading || undefined,
		onKeyDown,
		onFocus,
		onBlur: ({ currentTarget, relatedTarget }: FocusEvent) => {
			if (!currentTarget.contains(relatedTarget)) holds.current = false;
		},
		onDoubleClick: ({ target }: MouseEvent) => {
			const spot = spotOf(target as Element);
			if (spot && target === spot.element) edit(spot.row, spot.cell);
		},
	};
	return (
		<TableFrame {...props} {...frame}>
			<div {...own}>
				<div {...as("rowgroup")} className="cv-data-grid-head">
					<div ref={header} {...rowAt(0)}>
						{selectable && (
							<div
								{...as("columnheader")}
								className="cv-data-grid-cell"
								data-select=""
								data-pinned="start"
							>
								<input
									ref={(box) => {
										if (box) box.indeterminate = every === "indeterminate";
									}}
									type="checkbox"
									className="cv-checkbox"
									data-cell-focus=""
									tabIndex={stopAt(0, 0) ? 0 : -1}
									aria-label={text.selectAll}
									checked={every === true}
									disabled={rows.length === 0}
									onChange={({ nativeEvent }) => selectEvery(nativeEvent)}
								/>
							</div>
						)}
						{arranged.map((column, index) => (
							<HeaderCell
								key={column.id}
								column={column}
								index={index}
								active={stopAt(0, index + shift)}
								sort={sort?.column === column.id ? sort.direction : undefined}
								dragged={drop?.from === index}
								drop={
									drop && drop.to === index && drop.to !== drop.from
										? drop.to < drop.from
											? "before"
											: "after"
										: undefined
								}
								onSort={(event) =>
									changeSort(nextSort(sort, column.id), "header-press", event)
								}
								onResize={(width, event) =>
									resize(column, width, "drag", event)
								}
								onDrag={(x) => drag(index, x)}
								onDrop={(event) => {
									if (event && drop) move(drop.from, drop.to, "drag", event);
									setDrop(undefined);
								}}
							/>
						))}
					</div>
					{filtered && (
						<div {...rowAt(1)}>
							{selectable && (
								<div
									{...as("gridcell")}
									className="cv-data-grid-cell"
									data-select=""
									data-pinned="start"
									tabIndex={stopAt(1, 0) ? 0 : -1}
								/>
							)}
							{arranged.map((column, index) => (
								<div
									key={column.id}
									{...as("gridcell")}
									className="cv-data-grid-cell"
									style={pinStyle(column.pinned, index)}
									data-pinned={column.pinned}
									tabIndex={stopAt(1, index + shift) ? 0 : -1}
								>
									{column.filterable && (
										<input
											className="cv-data-grid-input"
											tabIndex={-1}
											aria-label={`${text.filter} ${column.header}`}
											placeholder={text.filter}
											value={filters[column.id] ?? ""}
											onChange={({ currentTarget, nativeEvent }) => {
												if (grid.current) grid.current.scrollTop = 0;
												changeFilters(
													{ ...filters, [column.id]: currentTarget.value },
													"input-change",
													nativeEvent,
												);
											}}
										/>
									)}
								</div>
							))}
						</div>
					)}
				</div>
				<div
					{...as("rowgroup")}
					className="cv-data-grid-body"
					style={{ blockSize: rows.length * size }}
				>
					{lines.map((line) => {
						const row = rows[line] as Row;
						const key = ids[line] ?? getRowId(row);
						return (
							<GridRow
								key={key}
								id={id}
								row={row}
								line={line}
								lead={lead}
								size={size}
								columns={arranged}
								rowHeader={rowHeader}
								selectable={selectable}
								selected={selection.has(key)}
								selectLabel={text.select}
								active={line === held ? at.cell : undefined}
								editing={line === held ? active.editing : undefined}
								actions={actions}
							/>
						);
					})}
				</div>
				{status}
			</div>
		</TableFrame>
	);
}
