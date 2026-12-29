import { MenuContent } from "../menu/content.js";
import { MenuCheckboxItem, MenuItem, MenuSeparator } from "../menu/items.js";
import { type Menu, MenuScope } from "../menu/state.js";
import type { Sort } from "../table/columns.js";
import type { GridColumn, Pinned } from "./layout.js";

export interface ColumnMenuLabels {
	columnMenu(header: string): string;
	sortAscending: string;
	sortDescending: string;
	pinLeft: string;
	pinRight: string;
	moveLeft: string;
	moveRight: string;
	hideColumn: string;
	showColumns: string;
}

export function ColumnMenu<Row>({
	menu,
	column: { id, header, pinned, sortable },
	rtl,
	labels,
	sort,
	canMove,
	canHide,
	canShow,
	landing,
	onSort,
	onPin,
	onMove,
	onHide,
	onShow,
}: {
	menu: Menu;
	column: GridColumn<Row>;
	rtl: boolean;
	labels: ColumnMenuLabels;
	sort?: Sort["direction"];
	canMove(step: number): boolean;
	canHide: boolean;
	canShow: boolean;
	landing(): HTMLElement | undefined;
	onSort(direction: Sort["direction"] | undefined, event?: Event): void;
	onPin(pinned: Pinned | undefined, event?: Event): void;
	onMove(step: number, event: Event): void;
	onHide(event: Event): void;
	onShow(event: Event): void;
}) {
	const pin = (side: Pinned, label: string) => (
		<MenuCheckboxItem
			value={`pin-${side}`}
			checked={pinned === side}
			closeOnSelect
			onCheckedChange={(on, { event }) => onPin(on ? side : undefined, event)}
		>
			{label}
		</MenuCheckboxItem>
	);
	const order = (direction: Sort["direction"], label: string) => (
		<MenuCheckboxItem
			value={direction}
			checked={sort === direction}
			closeOnSelect
			onCheckedChange={(on, { event }) =>
				onSort(on ? direction : undefined, event)
			}
		>
			{label}
		</MenuCheckboxItem>
	);
	const step = (by: number, label: string) => (
		<MenuItem disabled={!canMove(by)} onSelect={(event) => onMove(by, event)}>
			{label}
		</MenuItem>
	);
	return (
		<MenuScope value={menu}>
			<MenuContent
				key={id}
				align="end"
				aria-label={labels.columnMenu(header)}
				finalFocus={landing}
			>
				{sortable && (
					<>
						{order("ascending", labels.sortAscending)}
						{order("descending", labels.sortDescending)}
						<MenuSeparator />
					</>
				)}
				{pin(rtl ? "end" : "start", labels.pinLeft)}
				{pin(rtl ? "start" : "end", labels.pinRight)}
				<MenuSeparator />
				{step(rtl ? 1 : -1, labels.moveLeft)}
				{step(rtl ? -1 : 1, labels.moveRight)}
				<MenuSeparator />
				<MenuItem disabled={!canHide} onSelect={onHide}>
					{labels.hideColumn}
				</MenuItem>
				{canShow && <MenuItem onSelect={onShow}>{labels.showColumns}</MenuItem>}
			</MenuContent>
		</MenuScope>
	);
}
