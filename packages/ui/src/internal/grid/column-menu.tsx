import { useInsertionEffect } from "react";
import { MenuContent } from "../menu/content.js";
import { MenuCheckboxItem, MenuItem, MenuSeparator } from "../menu/items.js";
import { MenuScope, useMenuState } from "../menu/state.js";
import type { Sort } from "../table/columns.js";
import {
	type ColumnPins,
	type GridColumn,
	moveColumn,
	type Pinned,
} from "./layout.js";

export interface ColumnMenuWords {
	pinned(header: string, side?: "left" | "right"): string;
	hidden(header: string): string;
	shown: string;
	sortAscending: string;
	sortDescending: string;
	pinLeft: string;
	pinRight: string;
	moveLeft: string;
	moveRight: string;
	hideColumn: string;
	showColumns: string;
}

const words: ColumnMenuWords = {
	pinned: (header, side) =>
		side ? `${header}, pinned ${side}` : `${header}, not pinned`,
	hidden: (header) => `${header}, hidden`,
	shown: "All columns shown",
	sortAscending: "Sort ascending",
	sortDescending: "Sort descending",
	pinLeft: "Pin left",
	pinRight: "Pin right",
	moveLeft: "Move left",
	moveRight: "Move right",
	hideColumn: "Hide column",
	showColumns: "Show all columns",
};

export interface ColumnMenuSpot {
	column: string;
	rtl: boolean;
	open: boolean;
	trigger: HTMLElement;
	event: Event;
}

type Change<Value> = (
	value: Value,
	reason: "item-press",
	event?: Event,
) => boolean;

export interface ColumnMenuProps<Row> {
	id: string;
	label: string;
	spot: ColumnMenuSpot;
	columns: readonly GridColumn<Row>[];
	rowHeader?: string;
	labels?: Partial<ColumnMenuWords>;
	sort: Sort | null;
	pins: ColumnPins;
	hidden: readonly string[];
	changeSort: Change<Sort | null>;
	changePins: Change<ColumnPins>;
	changeHidden: Change<readonly string[]>;
	step(from: number, by: number, event: Event): boolean;
	activate(column?: string): void;
	landing(): HTMLElement | undefined;
	announce(message: string): void;
	onOpenChange(open: boolean): void;
	onLeave(): void;
}

export function ColumnMenu<Row>({
	id,
	label,
	spot: { column: key, rtl, open, trigger, event: opener },
	columns,
	rowHeader,
	labels,
	sort,
	pins,
	hidden,
	changeSort,
	changePins,
	changeHidden,
	step,
	activate,
	landing,
	announce,
	onOpenChange,
	onLeave,
}: ColumnMenuProps<Row>) {
	const menu = useMenuState({ open, onOpenChange });
	const { trigger: anchor, opener: cause } = menu;
	useInsertionEffect(() => {
		anchor.current = trigger;
		cause.current = opener;
	}, [anchor, cause, trigger, opener]);

	const index = columns.findIndex((column) => column.id === key);
	const column = columns[index];
	if (!column) return null;
	const { header, pinned, sortable } = column;
	const text = { ...words, ...labels };
	const direction = sort?.column === key ? sort.direction : undefined;

	const pin = (side: Pinned, name: "left" | "right", label: string) => (
		<MenuCheckboxItem
			value={`pin-${name}`}
			checked={pinned === side}
			closeOnSelect
			onCheckedChange={(on, { event }) => {
				const next = { ...pins, [key]: on ? side : null };
				if (!changePins(next, "item-press", event)) return;
				onLeave();
				announce(text.pinned(header, on ? name : undefined));
			}}
		>
			{label}
		</MenuCheckboxItem>
	);
	const order = (wanted: Sort["direction"], label: string) => (
		<MenuCheckboxItem
			value={wanted}
			checked={direction === wanted}
			closeOnSelect
			onCheckedChange={(on, { event }) =>
				changeSort(
					on ? { column: key, direction: wanted } : null,
					"item-press",
					event,
				)
			}
		>
			{label}
		</MenuCheckboxItem>
	);
	const move = (by: number, label: string) => (
		<MenuItem
			disabled={!moveColumn(columns, index, index + by)}
			onSelect={(event) => {
				if (step(index, by, event)) onLeave();
			}}
		>
			{label}
		</MenuItem>
	);
	return (
		<MenuScope value={menu}>
			<MenuContent
				key={key}
				id={id}
				align="end"
				aria-label={label}
				finalFocus={landing}
			>
				{sortable && (
					<>
						{order("ascending", text.sortAscending)}
						{order("descending", text.sortDescending)}
						<MenuSeparator />
					</>
				)}
				{pin(rtl ? "end" : "start", "left", text.pinLeft)}
				{pin(rtl ? "start" : "end", "right", text.pinRight)}
				<MenuSeparator />
				{move(rtl ? 1 : -1, text.moveLeft)}
				{move(rtl ? -1 : 1, text.moveRight)}
				<MenuSeparator />
				<MenuItem
					disabled={key === rowHeader}
					onSelect={(event) => {
						if (!changeHidden([...hidden, key], "item-press", event)) return;
						onLeave();
						activate((columns[index + 1] ?? columns[index - 1])?.id);
						announce(text.hidden(header));
					}}
				>
					{text.hideColumn}
				</MenuItem>
				{hidden.length > 0 && (
					<MenuItem
						onSelect={(event) => {
							if (changeHidden([], "item-press", event)) announce(text.shown);
						}}
					>
						{text.showColumns}
					</MenuItem>
				)}
			</MenuContent>
		</MenuScope>
	);
}
