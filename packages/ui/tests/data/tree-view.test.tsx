import { afterEach, expect, mock, test } from "bun:test";
import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	type TreeItem,
	TreeView,
	type TreeViewProps,
} from "../../src/data/tree-view";
import { expectAccessible } from "../support/axe";

const items: TreeItem[] = [
	{
		id: "src",
		label: "src",
		children: [
			{
				id: "routes",
				label: "routes",
				children: [
					{ id: "index", label: "index.ts" },
					{ id: "health", label: "health.ts" },
				],
			},
			{ id: "server", label: "server.ts" },
		],
	},
	{ id: "tests", label: "tests", children: [{ id: "smoke", label: "smoke" }] },
	{ id: "env", label: ".env", disabled: true },
	{ id: "readme", label: "readme.md" },
];

const Files = (props: Partial<TreeViewProps>) => (
	<TreeView aria-label="Files" items={items} {...props} />
);

afterEach(() => {
	document.documentElement.style.direction = "";
});

const press = (keys: string) => userEvent.keyboard(keys);
const here = () =>
	document.activeElement?.querySelector(".cv-tree-label")?.textContent;
const shown = () =>
	screen
		.getAllByRole("treeitem")
		.map((item) => item.querySelector(".cv-tree-label")?.textContent);
const marked = (attribute: string, value = "true") =>
	screen
		.getAllByRole("treeitem")
		.filter((item) => item.getAttribute(attribute) === value)
		.map((item) => item.querySelector(".cv-tree-label")?.textContent);
const row = (name: string) => screen.getByRole("treeitem", { name });

test("arrows open, enter, leave and close branches", async () => {
	const change = mock();
	render(<Files onExpandedChange={(ids) => change([...ids])} />);
	expect(shown()).toEqual(["src", "tests", ".env", "readme.md"]);
	await userEvent.tab();
	expect(here()).toBe("src");
	await press("{ArrowRight}");
	expect(here()).toBe("src");
	expect(change).toHaveBeenLastCalledWith(["src"]);
	await press("{ArrowRight}{ArrowRight}{ArrowRight}");
	expect(here()).toBe("index.ts");
	const leaf = row("index.ts");
	expect(leaf.getAttribute("aria-level")).toBe("3");
	expect(leaf.getAttribute("aria-setsize")).toBe("2");
	expect(leaf.getAttribute("aria-posinset")).toBe("1");
	expect(leaf.hasAttribute("aria-expanded")).toBe(false);
	await press("{ArrowRight}");
	expect(here()).toBe("index.ts");
	await press("{ArrowLeft}");
	expect(here()).toBe("routes");
	await press("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
	expect(here()).toBe("src");
	expect(shown()).toEqual(["src", "tests", ".env", "readme.md"]);
	await press("{ArrowLeft}");
	expect(here()).toBe("src");
	await expectAccessible();
});

test("Down, Up, Home, End, letters and * move without wrapping", async () => {
	render(<Files />);
	await userEvent.tab();
	await press("{ArrowUp}");
	expect(here()).toBe("src");
	await press("{ArrowDown}{ArrowDown}");
	expect(here()).toBe(".env");
	await press("{End}{ArrowDown}");
	expect(here()).toBe("readme.md");
	await press("{Home}*");
	expect(shown()).toEqual([
		"src",
		"routes",
		"server.ts",
		"tests",
		"smoke",
		".env",
		"readme.md",
	]);
	await press("te");
	expect(here()).toBe("tests");
	const stops = screen
		.getAllByRole("treeitem")
		.filter(({ tabIndex }) => tabIndex === 0);
	expect(stops).toHaveLength(1);
});

test("left and right swap in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Files />);
	await userEvent.tab();
	await press("{ArrowLeft}{ArrowLeft}");
	expect(here()).toBe("routes");
	await press("{ArrowRight}");
	expect(here()).toBe("src");
});

test("one item is selected at a time, and a disabled one never", async () => {
	const change = mock();
	render(<Files onSelectionChange={(ids) => change([...ids])} />);
	await userEvent.click(screen.getByText("src"));
	expect(marked("aria-selected")).toEqual(["src"]);
	expect(shown()).toContain("routes");
	await userEvent.click(screen.getByText(".env"));
	await press(" ");
	expect(marked("aria-selected")).toEqual(["src"]);
	await press("{ArrowDown} ");
	expect(marked("aria-selected")).toEqual(["readme.md"]);
	expect(change).toHaveBeenLastCalledWith(["readme"]);
	expect(screen.getByRole("tree").hasAttribute("aria-multiselectable")).toBe(
		false,
	);
});

test("the chevron opens a branch without selecting it", async () => {
	render(<Files />);
	const chevron = row("tests").querySelector(".cv-tree-toggle") as Element;
	await userEvent.click(chevron);
	expect(shown()).toContain("smoke");
	expect(marked("aria-selected")).toEqual([]);
});

test("Enter and a double click act on the item", async () => {
	const action = mock();
	render(<Files onAction={({ id }, { reason }) => action(id, reason)} />);
	await userEvent.tab();
	await press("{End}{Enter}");
	expect(action).toHaveBeenLastCalledWith("readme", "enter-key");
	await press("{ArrowUp}{Enter}");
	expect(action).toHaveBeenCalledTimes(1);
	await userEvent.dblClick(screen.getByText("readme.md"));
	expect(action).toHaveBeenLastCalledWith("readme", "item-press");
});

test("several items select with Space, Shift and Control", async () => {
	render(<Files selectionMode="multiple" defaultExpanded={new Set(["src"])} />);
	expect(screen.getByRole("tree").getAttribute("aria-multiselectable")).toBe(
		"true",
	);
	await userEvent.tab();
	await press(" {Shift>}{ArrowDown}{/Shift}");
	expect(marked("aria-selected")).toEqual(["src", "routes"]);
	await press("{ArrowDown}{ArrowDown}{Shift>} {/Shift}");
	expect(marked("aria-selected")).toEqual([
		"src",
		"routes",
		"server.ts",
		"tests",
	]);
	await press("{Control>}{Shift>}{Home}{/Shift}{/Control}");
	expect(here()).toBe("src");
	await press(" ");
	expect(marked("aria-selected")).toEqual(["routes", "server.ts", "tests"]);
	await press("{Control>}a{/Control}");
	expect(marked("aria-selected")).toHaveLength(5);
	await userEvent.click(screen.getByText("server.ts"));
	expect(marked("aria-selected")).toEqual(["server.ts"]);
	fireEvent.click(screen.getByText("src"), { ctrlKey: true });
	expect(marked("aria-selected")).toEqual(["src", "server.ts"]);
	fireEvent.click(screen.getByText("readme.md"), { shiftKey: true });
	expect(marked("aria-selected")).toHaveLength(5);
	await expectAccessible();
});

test("checkboxes carry through to children and up to parents", async () => {
	const change = mock();
	render(
		<Files
			selectionMode="checkbox"
			defaultExpanded={new Set(["src", "routes"])}
			defaultSelection={new Set(["index"])}
			onSelectionChange={(ids) => change([...ids].sort())}
		/>,
	);
	expect(marked("aria-checked", "mixed")).toEqual(["src", "routes"]);
	expect(row("src").hasAttribute("aria-selected")).toBe(false);
	await userEvent.click(screen.getByText("health.ts"));
	expect(marked("aria-checked")).toEqual(["routes", "index.ts", "health.ts"]);
	expect(marked("aria-checked", "mixed")).toEqual(["src"]);
	await press("{Home} ");
	expect(change).toHaveBeenLastCalledWith([
		"health",
		"index",
		"routes",
		"server",
		"src",
	]);
	await expectAccessible();
	await press(" ");
	expect(change).toHaveBeenLastCalledWith([]);
});

test("a disabled child keeps its state and does not block its parent", async () => {
	render(
		<Files
			selectionMode="checkbox"
			items={[
				{
					id: "all",
					label: "all",
					children: [
						{ id: "one", label: "one" },
						{ id: "two", label: "two", disabled: true },
					],
				},
			]}
			defaultExpanded={new Set(["all"])}
		/>,
	);
	await userEvent.tab();
	await press(" ");
	expect(marked("aria-checked")).toEqual(["one"]);
	expect(marked("aria-checked", "mixed")).toEqual(["all"]);
	await press(" ");
	expect(marked("aria-checked")).toEqual([]);
});

test("children load once, are announced and inherit a checked parent", async () => {
	let finish = (_: TreeItem[]) => {};
	const load = mock(
		() =>
			new Promise<TreeItem[]>((done) => {
				finish = done;
			}),
	);
	render(
		<Files
			items={[{ id: "bucket", label: "bucket", branch: true }]}
			selectionMode="checkbox"
			defaultSelection={new Set(["bucket"])}
			loadChildren={load}
		/>,
	);
	await userEvent.tab();
	await press("{ArrowRight}");
	expect(row("bucket").getAttribute("aria-busy")).toBe("true");
	const spoken = () => document.querySelector("[aria-live]")?.textContent;
	expect(spoken()).toBe("Loading bucket");
	await expectAccessible();
	await act(async () => finish([{ id: "day", label: "monday" }]));
	expect(shown()).toEqual(["bucket", "monday"]);
	expect(marked("aria-checked")).toEqual(["bucket", "monday"]);
	expect(spoken()).toBe("");
	await press("{ArrowLeft}{ArrowRight}");
	expect(load).toHaveBeenCalledTimes(1);
});

test("a failed load closes the branch, says so and can run again", async () => {
	const load = mock(async (): Promise<TreeItem[]> => {
		if (load.mock.calls.length === 1) throw new Error("offline");
		return [{ id: "day", label: "monday" }];
	});
	render(
		<Files
			items={[{ id: "bucket", label: "bucket", branch: true }]}
			loadChildren={load}
		/>,
	);
	await userEvent.tab();
	await press("{ArrowRight}");
	await waitFor(() =>
		screen.getByText("Could not load. Open it to try again."),
	);
	const bucket = screen.getByRole("treeitem");
	expect(bucket.getAttribute("aria-expanded")).toBe("false");
	expect(document.activeElement).toBe(bucket);
	await press("{ArrowRight}");
	await waitFor(() => expect(shown()).toEqual(["bucket", "monday"]));
});

test("controlled trees follow their values", async () => {
	render(
		<Files expanded={new Set(["tests"])} selection={new Set(["smoke"])} />,
	);
	await userEvent.click(screen.getByText("src"));
	expect(shown()).not.toContain("routes");
	expect(marked("aria-selected")).toEqual(["smoke"]);
});
