import { type KeyboardEvent, memo, type RefObject } from "react";
import { contentOf } from "../table/columns.js";
import { as, type GridColumn, pinStyle, rowAt } from "./layout.js";

export type Editing = "open" | "refused" | undefined;

export interface RowActions {
	toggle(line: number, event: Event): void;
	commit(value: string, reason: "commit-key" | "focus-out", event: Event): void;
	cancel(): void;
}

export const textOf = <Row,>(row: Row, { id, getValue }: GridColumn<Row>) =>
	getValue ? getValue(row) : String((row as Record<string, unknown>)[id] ?? "");

const begin = (input: HTMLInputElement | null) => {
	input?.focus();
	input?.select();
};

const Editor = ({
	label,
	value,
	refused,
	actions,
}: {
	label: string;
	value: string;
	refused: boolean;
	actions: RefObject<RowActions>;
}) => (
	<input
		ref={begin}
		className="cv-data-grid-input"
		aria-label={label}
		aria-invalid={refused || undefined}
		defaultValue={value}
		onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
			const { key, currentTarget, nativeEvent } = event;
			if (nativeEvent.isComposing || !["Enter", "Escape"].includes(key)) return;
			event.preventDefault();
			if (key === "Escape") actions.current.cancel();
			else
				actions.current.commit(currentTarget.value, "commit-key", nativeEvent);
		}}
		onBlur={({ currentTarget, nativeEvent }) => {
			if (document.activeElement !== currentTarget)
				actions.current.commit(currentTarget.value, "focus-out", nativeEvent);
		}}
	/>
);

function Row<Data>({
	id,
	row,
	line,
	lead,
	size,
	columns,
	rowHeader,
	selectable,
	selected,
	selectLabel,
	active,
	editing,
	actions,
}: {
	id: string;
	row: Data;
	line: number;
	lead: number;
	size: number;
	columns: readonly GridColumn<Data>[];
	rowHeader?: string;
	selectable: boolean;
	selected: boolean;
	selectLabel: string;
	active?: number;
	editing: Editing;
	actions: RefObject<RowActions>;
}) {
	const shift = Number(selectable);
	const box = `${id}-box-${line}`;
	const head = `${id}-head-${line}`;
	const own = {
		...rowAt(line + lead),
		style: { insetBlockStart: line * size },
		"aria-selected": selectable ? selected : undefined,
	};
	return (
		<div {...own}>
			{selectable && (
				<div
					{...as("gridcell")}
					className="cv-data-grid-cell"
					data-select=""
					data-pinned="start"
				>
					<input
						id={box}
						type="checkbox"
						className="cv-checkbox"
						data-cell-focus=""
						tabIndex={active === 0 ? 0 : -1}
						aria-label={selectLabel}
						aria-labelledby={`${box} ${head}`}
						checked={selected}
						onChange={({ nativeEvent }) =>
							actions.current.toggle(line, nativeEvent)
						}
					/>
				</div>
			)}
			{columns.map((column, index) => {
				const leads = column.id === rowHeader;
				const here = active === index + shift;
				return (
					<div
						key={column.id}
						{...as(leads ? "rowheader" : "gridcell")}
						id={leads ? head : undefined}
						className="cv-data-grid-cell"
						style={pinStyle(column.pinned, index)}
						tabIndex={here ? 0 : -1}
						data-align={column.align}
						data-pinned={column.pinned}
						data-editing={here && editing ? "" : undefined}
					>
						{here && editing ? (
							<Editor
								label={column.header}
								value={textOf(row, column)}
								refused={editing === "refused"}
								actions={actions}
							/>
						) : (
							contentOf(row, column)
						)}
					</div>
				);
			})}
		</div>
	);
}

export const GridRow = memo(Row) as typeof Row;
