import { afterEach, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
	DataGrid,
	type DataGridColumn,
	type DataGridFilters,
	type DataGridProps,
} from "../../src/data/data-grid";
import { expectAccessible } from "../support/axe";

interface Node {
	name: string;
	zone: string;
	load: number;
	note: string;
}

const nodes = (count: number): Node[] =>
	Array.from({ length: count }, (_, index) => ({
		name: `node-${index}`,
		zone: index % 2 ? "Ashburn" : "Frankfurt",
		load: (index * 7) % 100,
		note: "",
	}));

const columns: DataGridColumn<Node>[] = [
	{ id: "name", header: "Node", pinned: "start", width: 120 },
	{ id: "zone", header: "Zone" },
	{ id: "load", header: "Load", align: "end", sortable: true, width: 80 },
	{ id: "note", header: "Note", editable: true, width: 200 },
];

const Nodes = (props: Partial<DataGridProps<Node>>) => (
	<DataGrid
		aria-label="Nodes"
		columns={columns}
		rows={nodes(5)}
		getRowId={({ name }) => name}
		{...props}
	/>
);

const Filtered = () => {
	const [filters, setFilters] = useState<DataGridFilters>({});
	const zone = filters.zone?.toLowerCase() ?? "";
	return (
		<Nodes
			columns={columns.map((column) => ({
				...column,
				filterable: column.id === "zone",
			}))}
			rows={nodes(5).filter((node) => node.zone.toLowerCase().includes(zone))}
			filters={filters}
			onFiltersChange={setFilters}
		/>
	);
};

const sized = (name: "clientHeight" | "offsetHeight", value: number) =>
	Object.defineProperty(HTMLElement.prototype, name, {
		configurable: true,
		get: () => value,
	});

const natural = ["clientHeight", "offsetHeight"].map(
	(name) =>
		[
			name,
			Object.getOwnPropertyDescriptor(HTMLElement.prototype, name),
		] as const,
);

afterEach(() => {
	document.documentElement.style.direction = "";
	for (const [name, descriptor] of natural)
		if (descriptor)
			Object.defineProperty(HTMLElement.prototype, name, descriptor);
		else Reflect.deleteProperty(HTMLElement.prototype, name);
});

const here = () => {
	const cell = document.activeElement?.closest(
		"[role=gridcell],[role=rowheader],[role=columnheader]",
	);
	const row = cell?.parentElement;
	return [
		Number(row?.getAttribute("aria-rowindex")) - 1,
		row && cell ? [...row.children].indexOf(cell) : -1,
	];
};
const press = (keys: string) => userEvent.keyboard(keys);
const headers = () =>
	screen.getAllByRole("columnheader").map(({ textContent }) => textContent);
const picked = () =>
	screen
		.getAllByRole("row")
		.filter((row) => row.getAttribute("aria-selected") === "true").length;

test("one tab stop, and keys move between cells without wrapping", async () => {
	render(<Nodes />);
	const grid = screen.getByRole("grid", { name: "Nodes" });
	expect(grid.getAttribute("aria-rowcount")).toBe("6");
	expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
	await userEvent.tab();
	expect(here()).toEqual([0, 0]);
	await press("{ArrowLeft}{ArrowUp}");
	expect(here()).toEqual([0, 0]);
	await press("{ArrowDown}{ArrowRight}{ArrowRight}");
	expect(here()).toEqual([1, 2]);
	expect(document.activeElement?.textContent).toBe("0");
	await press("{End}{ArrowRight}");
	expect(here()).toEqual([1, 3]);
	await press("{Home}");
	expect(here()).toEqual([1, 0]);
	await press("{Control>}{End}{/Control}");
	expect(here()).toEqual([5, 3]);
	await press("{ArrowDown}");
	expect(here()).toEqual([5, 3]);
	await press("{Control>}{Home}{/Control}");
	expect(here()).toEqual([0, 0]);
	expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
	await userEvent.tab();
	expect(document.activeElement).toBe(document.body);
	await expectAccessible();
});

test("left and right swap in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Nodes />);
	await userEvent.tab();
	await press("{ArrowLeft}{ArrowLeft}{ArrowRight}");
	expect(here()).toEqual([0, 1]);
});

test("draws only the rows in view, and keeps the focused one", async () => {
	sized("clientHeight", 280);
	sized("offsetHeight", 28);
	render(<Nodes rows={nodes(100_000)} />);
	const grid = screen.getByRole("grid");
	expect(grid.getAttribute("aria-rowcount")).toBe("100001");
	expect(screen.getAllByRole("rowheader")).toHaveLength(18);
	act(() => screen.getByRole("rowheader", { name: "node-3" }).focus());
	await press("{PageDown}");
	expect(here()).toEqual([12, 0]);
	act(() => {
		grid.scrollTop = 28 * 5000;
		fireEvent.scroll(grid);
	});
	const names = screen
		.getAllByRole("rowheader")
		.map(({ textContent }) => textContent);
	expect(names).toHaveLength(21);
	expect(names.slice(0, 2)).toEqual(["node-11", "node-4998"]);
	expect(document.activeElement?.textContent).toBe("node-11");
	await press("{Control>}{End}{/Control}");
	expect(here()).toEqual([100_000, 3]);
	expect(
		document.activeElement?.closest<HTMLElement>("[role=row]")?.style
			.insetBlockStart,
	).toBe(`${99_999 * 28}px`);
});

test("sorting is reported and shown, and the caller orders the rows", async () => {
	const change = mock();
	render(<Nodes onSortChange={(sort) => change(sort)} />);
	await userEvent.tab();
	await press("{ArrowRight}{ArrowRight}{Enter}");
	expect(change).toHaveBeenLastCalledWith({
		column: "load",
		direction: "ascending",
	});
	const load = screen.getByRole("columnheader", { name: "Load" });
	expect(load.getAttribute("aria-sort")).toBe("ascending");
	await press(" ");
	expect(load.getAttribute("aria-sort")).toBe("descending");
	expect(here()).toEqual([0, 2]);
});

test("filters report their text, and Escape returns to the cell", async () => {
	render(<Filtered />);
	await userEvent.tab();
	await press("{ArrowDown}{ArrowRight}{Enter}ash");
	const filter = screen.getByRole("textbox", { name: "Filter Zone" });
	expect(document.activeElement).toBe(filter);
	expect(screen.getAllByRole("rowheader")).toHaveLength(2);
	expect(screen.getByRole("grid").getAttribute("aria-rowcount")).toBe("4");
	await press("{Home}");
	expect(document.activeElement).toBe(filter);
	await press("{Escape}{ArrowDown}");
	expect(here()).toEqual([2, 1]);
	await expectAccessible();
});

test("rows select from the checkbox, by range and all at once", async () => {
	const change = mock();
	render(
		<Nodes
			selectable
			onSelectionChange={(selection) => change([...selection])}
		/>,
	);
	const all = screen.getByRole<HTMLInputElement>("checkbox", {
		name: "Select all rows",
	});
	await userEvent.click(
		screen.getByRole("checkbox", { name: "Select node-1" }),
	);
	expect(change).toHaveBeenLastCalledWith(["node-1"]);
	expect(all.indeterminate).toBe(true);
	fireEvent.click(screen.getByRole("checkbox", { name: "Select node-3" }), {
		shiftKey: true,
	});
	expect(change).toHaveBeenLastCalledWith(["node-1", "node-2", "node-3"]);
	expect(picked()).toBe(3);
	await press("{ArrowRight}{Shift>} {/Shift}");
	expect(picked()).toBe(2);
	await press("{Control>}a{/Control}");
	expect(picked()).toBe(5);
	expect(all.checked).toBe(true);
	await press("{Control>}{Home}{/Control} ");
	expect(document.activeElement).toBe(all);
	expect(picked()).toBe(0);
	await expectAccessible();
});

test("a cell edits with Enter or F2, and Escape drops the draft", async () => {
	const edit = mock();
	render(
		<Nodes
			onCellEdit={({ rowId, column, value }, { reason }) =>
				edit(rowId, column, value, reason)
			}
		/>,
	);
	await userEvent.tab();
	await press("{ArrowDown}{Enter}");
	expect(screen.queryByRole("textbox")).toBeNull();
	await press("{End}{F2}draining{Escape}");
	expect(edit).not.toHaveBeenCalled();
	expect(here()).toEqual([1, 3]);
	await press("{Enter}{Enter}");
	expect(edit).not.toHaveBeenCalled();
	await press("{Enter}draining");
	expect(screen.getByRole("textbox", { name: "Note" })).toBeTruthy();
	await expectAccessible();
	await press("{Enter}");
	expect(edit).toHaveBeenLastCalledWith(
		"node-0",
		"note",
		"draining",
		"commit-key",
	);
	expect(document.activeElement?.getAttribute("role")).toBe("gridcell");
	await press("{ArrowDown}{Enter}gone");
	await userEvent.click(screen.getByRole("rowheader", { name: "node-4" }));
	expect(edit).toHaveBeenLastCalledWith("node-1", "note", "gone", "focus-out");
	expect(here()).toEqual([5, 0]);
	expect(screen.queryByRole("textbox")).toBeNull();
});

test("a refused edit stays open and is marked invalid", async () => {
	render(<Nodes onCellEdit={(_, details) => details.cancel()} />);
	const cell = screen.getAllByRole("gridcell")[2] as HTMLElement;
	await userEvent.dblClick(cell);
	await press("no{Enter}");
	const editor = screen.getByRole<HTMLInputElement>("textbox");
	expect(editor.getAttribute("aria-invalid")).toBe("true");
	expect(editor.value).toBe("no");
	await press("{Escape}");
	expect(screen.queryByRole("textbox")).toBeNull();
	expect(document.activeElement).toBe(cell);
});

test("focus stays in its place when the rows change under it", async () => {
	const { rerender } = render(<Nodes />);
	act(() => screen.getByRole("rowheader", { name: "node-4" }).focus());
	rerender(<Nodes rows={nodes(5).reverse()} />);
	expect(document.activeElement?.textContent).toBe("node-0");
	rerender(<Nodes rows={nodes(2)} />);
	expect(document.activeElement?.textContent).toBe("node-1");
	expect(here()).toEqual([2, 0]);
});

test("columns move and resize from the header keyboard", async () => {
	const order = mock();
	const widths = mock();
	render(
		<Nodes
			onColumnOrderChange={(next) => order(next)}
			onColumnWidthsChange={(next) => widths(next)}
		/>,
	);
	await userEvent.tab();
	await press("{Shift>}{ArrowRight}{/Shift}");
	expect(order).not.toHaveBeenCalled();
	await press("{ArrowRight}{Shift>}{ArrowRight}{/Shift}");
	expect(headers()).toEqual(["Node", "Load", "Zone", "Note"]);
	expect(here()).toEqual([0, 2]);
	expect(document.activeElement?.textContent).toBe("Zone");
	const spoken = () =>
		document.querySelector("[aria-live]")?.textContent as string;
	expect(spoken()).toBe("Zone, column 3 of 4");
	await press("{Alt>}{ArrowRight}{/Alt}");
	expect(widths).toHaveBeenLastCalledWith({ zone: 64 });
	expect(spoken()).toBe("Zone, 64 pixels wide");
	const frame = screen.getByRole("grid").parentElement as HTMLElement;
	expect(frame.style.getPropertyValue("--grid-columns")).toBe(
		"120px 80px 64px 200px",
	);
	expect(frame.style.getPropertyValue("--pin-0")).toBe("0px");
	await expectAccessible();
});

test("controlled layout, sort and selection follow their values", async () => {
	render(
		<Nodes
			selectable
			selection={new Set()}
			sort={null}
			columnOrder={["note", "zone"]}
			columnWidths={{ zone: 90 }}
		/>,
	);
	expect(headers()).toEqual(["", "Node", "Note", "Zone", "Load"]);
	await userEvent.click(
		screen.getByRole("checkbox", { name: "Select node-1" }),
	);
	await userEvent.click(screen.getByRole("button", { name: "Load" }));
	expect(picked()).toBe(0);
	expect(
		screen
			.getByRole("columnheader", { name: "Load" })
			.getAttribute("aria-sort"),
	).toBeNull();
});

test("Enter reaches a control inside a cell and Escape leaves it", async () => {
	render(
		<Nodes
			columns={[
				{ id: "name", header: "Node" },
				{
					id: "zone",
					header: "Zone",
					cell: ({ zone }) => (
						<button type="button" tabIndex={-1}>
							{zone}
						</button>
					),
				},
			]}
		/>,
	);
	await userEvent.tab();
	await press("{ArrowDown}{ArrowRight}{Enter}");
	expect(document.activeElement?.tagName).toBe("BUTTON");
	await press("{ArrowLeft}");
	expect(document.activeElement?.tagName).toBe("BUTTON");
	await press("{Escape}{ArrowLeft}");
	expect(here()).toEqual([1, 0]);
});

test("says when it is empty and when it is loading", async () => {
	const { rerender } = render(<Nodes rows={[]} empty="No nodes" />);
	expect(screen.getByText("No nodes")).toBeTruthy();
	await expectAccessible();
	rerender(<Nodes rows={[]} loading />);
	expect(screen.queryByText("No nodes")).toBeNull();
	expect(screen.getByRole("grid").getAttribute("aria-busy")).toBe("true");
	expect(
		screen.getByRole("progressbar", { name: "Loading rows" }),
	).toBeTruthy();
	await expectAccessible();
});
