import { apg, type Docs, type PropText } from "./entry";

const rows: Record<string, PropText> = {
	columns:
		"Column definitions. Keep the array stable between renders, outside the component or in useMemo.",
	rows: "Records to show, in the order you pass them.",
	getRowId: "Returns a unique id for a row. Selection holds these ids.",
	rowHeader: "Id of the column that names each row for screen readers.",
	sort: "Controlled sort, as a column id and a direction. null means unsorted.",
	defaultSort: "Starting sort when uncontrolled.",
	onSortChange:
		"Called before the sort changes. Headers go from ascending to descending to unsorted.",
	selectable: "Adds a checkbox to every row and one for all rows.",
	selection: "Controlled set of selected row ids.",
	defaultSelection: "Starting selection when uncontrolled.",
	onSelectionChange: "Called with the new set of ids before it changes.",
	loading: "Shows progress over the rows, or placeholders when there are none.",
	empty: "Shown when there are no rows and nothing is loading.",
};

export const data: Record<string, Docs> = {
	table: {
		html: "table",
		pattern: apg("Table", "table"),
		keyboard: [
			["Tab", "Moves through sort buttons, checkboxes and the scroll area."],
			["Enter, Space", "On a header, changes the sort."],
			["Space", "On a checkbox, selects the row or every row."],
			["ArrowLeft, ArrowRight", "Scrolls a focused table that is too wide."],
		],
		parts: {
			Table: {
				...rows,
				caption: "Visible title that also names the table.",
				labels: "Text for the loading message and the checkbox names.",
			},
		},
		variants: { states: "Loading and empty" },
		usage:
			"A column needs an id and a header. It reads row[id] unless you pass cell, and align sets start, center or end. Give sortable a compare function to sort the rows here, or true to sort them yourself in onSortChange. Set maxBlockSize in style to keep the header in view while the rows scroll.",
	},
	"data-grid": {
		html: "data-grid",
		pattern: apg("Grid", "grid"),
		keyboard: [
			["Tab", "Moves into the grid, then out of it."],
			[
				"ArrowUp, ArrowDown, ArrowLeft, ArrowRight",
				"Moves one cell. It stops at the edges.",
			],
			["Home, End", "Moves to the first or last cell in the row."],
			["PageUp, PageDown", "Moves one screen of rows."],
			["Ctrl+Home, Ctrl+End", "Moves to the first or last cell in the grid."],
			[
				"Enter, F2",
				"Edits the cell, or enters the sort button, filter or control inside it.",
			],
			["Enter", "While editing, saves and returns to the cell."],
			["Escape", "Leaves the editor or control. An edit is dropped."],
			["Shift+Space", "Selects the current row."],
			["Ctrl+A", "Selects every row."],
			["Shift+ArrowLeft, Shift+ArrowRight", "On a header, moves the column."],
			["Alt+ArrowLeft, Alt+ArrowRight", "On a header, resizes the column."],
			[
				"Alt+ArrowDown",
				"On a header, opens the column menu. Enter does too when the column has no sort button.",
			],
		],
		parts: {
			DataGrid: {
				...rows,
				rows: "Records to show, already sorted and filtered by you.",
				filters: "Controlled filter text by column id.",
				defaultFilters: "Starting filter text when uncontrolled.",
				onFiltersChange:
					"Called on every change to a filter. Use it to filter the rows.",
				columnOrder:
					"Controlled column ids in order. Columns left out follow in their own order.",
				defaultColumnOrder: "Starting column order when uncontrolled.",
				onColumnOrderChange: "Called before a column moves.",
				columnWidths: "Controlled widths in pixels by column id.",
				defaultColumnWidths: "Starting widths when uncontrolled.",
				onColumnWidthsChange: "Called before a column changes width.",
				columnMenu:
					"Adds a menu to every header to sort, pin, move and hide its column. It is the way to move a column on touch. Its code loads only when this is on.",
				columnPins:
					"Controlled pins by column id, as start, end or null for not pinned. They win over pinned on the column.",
				defaultColumnPins: "Starting pins when uncontrolled.",
				onColumnPinsChange: "Called before a column is pinned or unpinned.",
				hiddenColumns: "Controlled ids of hidden columns.",
				defaultHiddenColumns: "Starting hidden columns when uncontrolled.",
				onHiddenColumnsChange:
					"Called before a column is hidden or all of them are shown.",
				onCellEdit:
					"Called with the new text when an edit is saved. Update your rows here, or call details.cancel() to refuse the value and keep the editor open.",
				labels:
					"Text for loading, checkboxes, filters, the column menu and announcements.",
			},
		},
		variants: { menu: "Column menu" },
		usage:
			"The grid draws only the rows near the view, and you keep the rows. Give it a height with maxBlockSize in style. A column takes the same fields as a table column plus width, minWidth, maxWidth, pinned, filterable and editable. Add getValue when the text to edit differs from row[id]. The column named by rowHeader cannot be hidden, because it names the rows. Once a column is hidden, every column menu offers to show all columns. Text too long for its column ends in an ellipsis, and the cell shows all of it while it has focus.",
	},
	"tree-view": {
		html: "tree",
		pattern: apg("Tree View", "treeview"),
		keyboard: [
			["ArrowUp, ArrowDown", "Moves between visible items."],
			["ArrowRight", "Opens a branch, then moves to its first child."],
			["ArrowLeft", "Closes a branch, or moves to the parent."],
			["Home, End", "Moves to the first or last visible item."],
			["A-Z", "Moves to the next item that starts with the typed letters."],
			["*", "Opens every branch beside the current item."],
			["Enter", "Calls onAction, or selects the item without it."],
			["Space", "Selects the item or toggles its checkbox."],
			[
				"Shift+ArrowUp, Shift+ArrowDown",
				"With multiple selection, moves and extends the selection.",
			],
			["Shift+Space", "With multiple selection, selects up to this item."],
			[
				"Ctrl+Shift+Home, Ctrl+Shift+End",
				"With multiple selection, selects from this item to the first or last.",
			],
			["Ctrl+A", "With multiple selection, selects every visible item."],
		],
		parts: {
			TreeView: {
				items:
					"Nested items with an id, a label and children. icon, detail and disabled are optional. branch marks an item whose children load later.",
				expanded: "Controlled set of open branch ids.",
				defaultExpanded: "Starting open branches when uncontrolled.",
				onExpandedChange: "Called before a branch opens or closes.",
				selectionMode:
					"single and multiple select rows. checkbox adds boxes that carry through to children.",
				selection: "Controlled set of selected or checked ids.",
				defaultSelection: "Starting selection when uncontrolled.",
				onSelectionChange: "Called with the new set of ids before it changes.",
				onAction:
					"Called on Enter or a double click, for example to open a file.",
				loadChildren:
					"Returns the children of a branch the first time it opens. If it fails, the branch closes and the next open tries again.",
				labels: "Text for loading and failed branches.",
			},
		},
		variants: { checkbox: "Checkboxes", lazy: "Children on demand" },
	},
	timeline: {
		html: "timeline",
		parts: {
			Timeline: {
				items:
					"Events with an id, a time and a title, in the order to read them. description, status and marker are optional.",
				groupByDay: "Puts events under a heading for each day.",
				headingLevel: "Level of the day headings, to fit the page outline.",
				dayFormat:
					"Intl.DateTimeFormat options for the day headings, or a function that returns the text.",
				timeFormat:
					"The same for each time. It shows hours and minutes, and adds the date when groupByDay is off.",
				locale: "Language of dates and times. It follows the page when unset.",
				timeZone:
					"Zone for days and times. It follows the reader when unset, and the server draws UTC.",
				labels: "Names of the info, success, warning and error markers.",
			},
		},
		variants: { list: "One list" },
	},
	"code-block": {
		html: "code",
		pattern: apg("Tabs", "tabs"),
		keyboard: [
			["Tab", "Moves through the file tabs, the buttons and the code."],
			["ArrowLeft, ArrowRight", "Moves between files, or scrolls the code."],
			["Home, End", "On a file tab, moves to the first or last file."],
			["Enter, Space", "Presses the wrap or copy button."],
		],
		parts: {
			CodeBlock: {
				code: "Source text. With diff, a unified diff of one file.",
				filename:
					"Shown in the header. Without it there is only a copy button.",
				language: "Passed to highlight. Without it the code stays plain.",
				diff: [
					"Reads + and - at the start of each line and numbers from @@ lines. Copying gives the new version.",
					"false",
				],
				highlightLines:
					"Lines to mark, as numbers or [first, last] pairs. In a diff they count in the new version.",
				tokens:
					"Ready colored tokens, one array per line. Use them when the code is highlighted on the server.",
				files:
					"Several files as tabs. Each takes the props above, and filename is required.",
				file: "Controlled name of the open file.",
				defaultFile: "File open at first. Empty means the first one.",
				onFileChange: "Called before another file opens.",
				highlight:
					"Returns colored tokens for a piece of code, or a promise of them. Keep the function stable between renders.",
				lineNumbers: "Numbers the lines. Numbers are never selected or copied.",
				wrap: "Controlled wrapping of long lines.",
				defaultWrap: "Starting state of wrapping when uncontrolled.",
				onWrapChange: "Called before wrapping changes.",
				labels: "Names of the buttons and the copy messages.",
			},
		},
		variants: {
			files: "Files",
			diff: "Diff",
			highlight: "Syntax colors with Shiki",
		},
		usage:
			"The component has no highlighter of its own. The Shiki example loads it when the first block appears. The --cv-code- prefix connects it to the Canvas token colors, so the code follows the theme.",
	},
};
