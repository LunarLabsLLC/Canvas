"use client";

import { type ReactNode, useId, useMemo, useRef } from "react";
import { Checkbox } from "../forms/checkbox.js";
import { Skeleton } from "../foundations/skeleton.js";
import { useOverflow } from "../internal/scroll/overflow.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import {
	type Column,
	contentOf,
	nextSort,
	type Sort,
} from "../internal/table/columns.js";
import { TableFrame } from "../internal/table/frame.js";
import {
	allSelected,
	nothing,
	type Selection,
	withSelected,
} from "../internal/table/selection.js";
import type { PartProps } from "../lib/props.js";

export interface TableColumn<Row> extends Column<Row> {
	sortable?: boolean | ((first: Row, second: Row) => number);
}

export type TableSort = Sort;
export type TableSelection = Selection;

const words = {
	loading: "Loading rows",
	select: "Select",
	selectAll: "Select all rows",
};

export type TableProps<Row> = Omit<PartProps<"div">, "children" | "role"> & {
	columns: readonly TableColumn<Row>[];
	rows: readonly Row[];
	getRowId: (row: Row) => string;
	rowHeader?: string;
	caption?: ReactNode;
	sort?: TableSort | null;
	defaultSort?: TableSort | null;
	onSortChange?: ChangeHandler<TableSort | null, "header-press">;
	selectable?: boolean;
	selection?: TableSelection;
	defaultSelection?: TableSelection;
	onSelectionChange?: ChangeHandler<
		TableSelection,
		"item-press" | "select-all"
	>;
	loading?: boolean;
	empty?: ReactNode;
	labels?: Partial<typeof words>;
};

const placeholders = [0, 1, 2, 3, 4];

function sorted<Row>(
	rows: readonly Row[],
	columns: readonly TableColumn<Row>[],
	sort: TableSort | null,
) {
	const compare = columns.find(({ id }) => id === sort?.column)?.sortable;
	if (typeof compare !== "function") return rows;
	const sign = sort?.direction === "descending" ? -1 : 1;
	return [...rows].sort((first, second) => sign * compare(first, second));
}

export function Table<Row>({
	columns,
	rows,
	getRowId,
	rowHeader = columns[0]?.id,
	caption,
	sort: controlledSort,
	defaultSort = null,
	onSortChange,
	selectable = false,
	selection: controlledSelection,
	defaultSelection = nothing,
	onSelectionChange,
	loading = false,
	empty = "No rows",
	labels,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	...props
}: TableProps<Row>) {
	const id = useId();
	const scroller = useRef<HTMLDivElement>(null);
	const scrolls = useOverflow(scroller);
	const text = { ...words, ...labels };
	const [sort, changeSort] = useControlled(
		controlledSort,
		defaultSort,
		onSortChange,
	);
	const [selection, select] = useControlled(
		controlledSelection,
		defaultSelection,
		onSelectionChange,
	);
	const shown = useMemo(
		() => sorted(rows, columns, sort),
		[rows, columns, sort],
	);
	const ids = shown.map((row) => getRowId(row));
	const every = allSelected(ids, selection);
	const width = columns.length + Number(selectable);
	const named = {
		"aria-label": label,
		"aria-labelledby": labelledBy ?? (caption ? `${id}-caption` : undefined),
	};
	const region = scrolls && { role: "region", tabIndex: 0, ...named };

	return (
		<TableFrame loading={loading ? text.loading : undefined} {...props}>
			<div ref={scroller} className="cv-table-scroll" {...region}>
				<table className="cv-table" aria-busy={loading || undefined} {...named}>
					{caption && <caption id={`${id}-caption`}>{caption}</caption>}
					<thead>
						<tr>
							{selectable && (
								<td data-select="">
									<Checkbox
										aria-label={text.selectAll}
										checked={every}
										disabled={ids.length === 0}
										onCheckedChange={(_, { event }) =>
											select(
												withSelected(selection, ids, every !== true),
												"select-all",
												event,
											)
										}
									/>
								</td>
							)}
							{columns.map(({ id: column, header, align, sortable }) => (
								<th
									key={column}
									scope="col"
									data-align={align}
									aria-sort={
										sort?.column === column ? sort.direction : undefined
									}
								>
									{sortable ? (
										<button
											type="button"
											className="cv-table-sort"
											onClick={({ nativeEvent }) =>
												changeSort(
													nextSort(sort, column),
													"header-press",
													nativeEvent,
												)
											}
										>
											{header}
										</button>
									) : (
										header
									)}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{shown.map((row, index) => {
							const key = ids[index] ?? "";
							const selected = selection.has(key);
							const box = `${id}-box-${index}`;
							const head = `${id}-row-${index}`;
							return (
								<tr key={key} data-selected={selected ? "" : undefined}>
									{selectable && (
										<td data-select="">
											<Checkbox
												id={box}
												aria-label={text.select}
												aria-labelledby={`${box} ${head}`}
												checked={selected}
												onCheckedChange={(on, { event }) =>
													select(
														withSelected(selection, [key], on === true),
														"item-press",
														event,
													)
												}
											/>
										</td>
									)}
									{columns.map((column) => {
										const leads = column.id === rowHeader;
										const Cell = leads ? "th" : "td";
										return (
											<Cell
												key={column.id}
												id={leads ? head : undefined}
												scope={leads ? "row" : undefined}
												data-align={column.align}
											>
												{contentOf(row, column)}
											</Cell>
										);
									})}
								</tr>
							);
						})}
						{rows.length === 0 &&
							loading &&
							placeholders.map((line) => (
								<tr key={line}>
									{selectable && <td data-select="" />}
									{columns.map(({ id: column }) => (
										<td key={column}>
											<Skeleton />
										</td>
									))}
								</tr>
							))}
						{rows.length === 0 && !loading && (
							<tr>
								<td className="cv-table-empty" colSpan={width}>
									{empty}
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</TableFrame>
	);
}
