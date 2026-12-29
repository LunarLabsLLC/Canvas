import { expect, mock, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Table, type TableColumn, type TableProps } from "../../src/data/table";
import { expectAccessible } from "../support/axe";

interface Server {
	name: string;
	region: string;
	load: number;
}

const servers: Server[] = [
	{ name: "fra-2", region: "Frankfurt", load: 71 },
	{ name: "iad-1", region: "Ashburn", load: 12 },
	{ name: "lhr-4", region: "London", load: 43 },
];

const columns: TableColumn<Server>[] = [
	{ id: "name", header: "Server", sortable: true },
	{ id: "region", header: "Region" },
	{
		id: "load",
		header: "Load",
		align: "end",
		sortable: (first, second) => first.load - second.load,
		cell: ({ load }) => `${load}%`,
	},
];

const Servers = (props: Partial<TableProps<Server>>) => (
	<Table
		caption="Servers"
		columns={columns}
		rows={servers}
		getRowId={({ name }) => name}
		{...props}
	/>
);

const names = () =>
	screen.getAllByRole("rowheader").map(({ textContent }) => textContent);
const sortOf = (name: string) =>
	screen.getByRole("columnheader", { name }).getAttribute("aria-sort");
const checked = () =>
	screen
		.getAllByRole("checkbox")
		.map((box) => box.getAttribute("aria-checked"));

test("uses table semantics with a caption, column and row headers", async () => {
	render(<Servers />);
	const table = screen.getByRole("table", { name: "Servers" });
	expect(within(table).getAllByRole("row")).toHaveLength(4);
	expect(within(table).getAllByRole("columnheader")).toHaveLength(3);
	expect(screen.getByRole("cell", { name: "71%" }).dataset.align).toBe("end");
	expect(names()).toEqual(["fra-2", "iad-1", "lhr-4"]);
	await expectAccessible();
});

test("a header press sorts up, then down, then clears", async () => {
	const change = mock();
	render(<Servers onSortChange={(sort) => change(sort)} />);
	const load = screen.getByRole("button", { name: "Load" });
	load.focus();
	await userEvent.keyboard("{Enter}");
	expect(names()).toEqual(["iad-1", "lhr-4", "fra-2"]);
	expect(sortOf("Load")).toBe("ascending");
	expect(sortOf("Server")).toBeNull();
	await userEvent.keyboard(" ");
	expect(names()).toEqual(["fra-2", "lhr-4", "iad-1"]);
	expect(change).toHaveBeenLastCalledWith({
		column: "load",
		direction: "descending",
	});
	await userEvent.keyboard("{Enter}");
	expect(sortOf("Load")).toBeNull();
	expect(names()).toEqual(["fra-2", "iad-1", "lhr-4"]);
	await expectAccessible();
});

test("a column without a comparator leaves the order to the caller", async () => {
	const change = mock();
	render(
		<Servers
			sort={{ column: "name", direction: "descending" }}
			onSortChange={(sort) => change(sort)}
		/>,
	);
	expect(names()).toEqual(["fra-2", "iad-1", "lhr-4"]);
	await userEvent.click(screen.getByRole("button", { name: "Server" }));
	expect(change).toHaveBeenCalledWith(null);
	expect(sortOf("Server")).toBe("descending");
});

test("the header checkbox is mixed, then selects and clears every row", async () => {
	const change = mock();
	render(
		<Servers
			selectable
			defaultSelection={new Set(["elsewhere"])}
			onSelectionChange={(selection) => change([...selection])}
		/>,
	);
	expect(checked()).toEqual(["false", "false", "false", "false"]);
	await userEvent.click(screen.getByRole("checkbox", { name: "Select iad-1" }));
	expect(checked()).toEqual(["mixed", "false", "true", "false"]);
	const all = screen.getByRole("checkbox", { name: "Select all rows" });
	await userEvent.click(all);
	expect(checked()).toEqual(["true", "true", "true", "true"]);
	await expectAccessible();
	await userEvent.click(all);
	expect(checked()).toEqual(["false", "false", "false", "false"]);
	expect(change).toHaveBeenLastCalledWith(["elsewhere"]);
});

test("controlled selection follows its value", async () => {
	render(<Servers selectable selection={new Set(["fra-2"])} />);
	await userEvent.click(screen.getByRole("checkbox", { name: "Select iad-1" }));
	expect(checked()).toEqual(["mixed", "true", "false", "false"]);
});

test("says when it is empty and when it is loading", async () => {
	const { rerender } = render(<Servers rows={[]} empty="No servers yet" />);
	expect(screen.getByRole("cell").textContent).toBe("No servers yet");
	expect(screen.getByRole("cell").getAttribute("colspan")).toBe("3");
	await expectAccessible();
	rerender(<Servers rows={[]} loading />);
	expect(screen.queryByText("No servers yet")).toBeNull();
	expect(screen.getByRole("table").getAttribute("aria-busy")).toBe("true");
	expect(document.querySelector("[aria-live]")?.textContent).toBe(
		"Loading rows",
	);
	expect(document.querySelectorAll(".cv-skeleton").length).toBe(15);
	await expectAccessible();
	rerender(<Servers loading labels={{ loading: "Refreshing" }} />);
	expect(names()).toHaveLength(3);
	expect(screen.getByRole("progressbar", { name: "Refreshing" })).toBeTruthy();
});

test("a table wider than its frame can be scrolled from the keyboard", () => {
	const wide = Object.getOwnPropertyDescriptor(
		HTMLElement.prototype,
		"scrollWidth",
	);
	Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
		configurable: true,
		get: () => 900,
	});
	render(<Servers />);
	const region = screen.getByRole("region", { name: "Servers" });
	expect(region.tabIndex).toBe(0);
	expect(region.parentElement?.hasAttribute("data-overflow-end")).toBe(true);
	expect(region.parentElement?.hasAttribute("data-overflow-start")).toBe(false);
	if (wide) Object.defineProperty(HTMLElement.prototype, "scrollWidth", wide);
	else Reflect.deleteProperty(HTMLElement.prototype, "scrollWidth");
});
