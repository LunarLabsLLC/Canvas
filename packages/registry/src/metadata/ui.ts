import type { Metadata } from "./metadata";

export const uiMetadata: Record<string, Metadata> = {
	"alert-dialog": {
		title: "Alert Dialog",
		description:
			"A modal that asks for a decision before a risky action goes ahead.",
		accessibility: [
			"Uses the alertdialog role, named by its title and described by its description.",
			"Focus starts on the first close button, so put the safe choice first.",
			"A press outside leaves it open. Escape closes it and returns focus to the trigger.",
		],
	},
	avatar: {
		title: "Avatar",
		description: "A person or team as an image, with initials as the fallback.",
		accessibility: [
			"The name prop is the accessible name. The image and initials are hidden from assistive technology.",
		],
	},
	badge: {
		title: "Badge",
		description: "A short status or category label.",
		accessibility: [
			"State the status in text. The tone colour alone is not announced.",
		],
	},
	"bar-chart": {
		title: "Bar Chart",
		description:
			"Compares amounts by category, with grouped series, values below zero and a table view.",
		accessibility: [
			"The chart is a group named by its title and described by its lowest and highest values. It is one tab stop.",
			"Arrow keys, Home and End move between categories. Each one is named with its values, and Escape hides the tip.",
			"A pressed button swaps the chart for a table with the same numbers.",
		],
	},
	breadcrumbs: {
		title: "Breadcrumbs",
		description: "The path from the top level to the current page.",
		accessibility: [
			"Renders a navigation landmark labelled Breadcrumb around an ordered list.",
			'The current page carries aria-current="page".',
		],
	},
	button: {
		title: "Button",
		description:
			"Triggers an action. Comes in four variants, three sizes and a loading state.",
		accessibility: [
			'Defaults to type="button", so it never submits a form by accident.',
			"While loading it keeps its name and focus, sets aria-busy and ignores presses.",
		],
	},
	calendar: {
		title: "Calendar",
		description:
			"Picks one date, a range or several dates, with limits and locale-aware names.",
		accessibility: [
			"The month is a grid. Arrow keys move by day and week, Home and End within the week.",
			"Page Up and Page Down change the month, and the year with Shift. Enter or Space picks.",
			"Each day is announced with its full date. Unavailable days stay reachable and announce as disabled.",
		],
	},
	checkbox: {
		title: "Checkbox",
		description: "Turns one option on or off, with an indeterminate state.",
		accessibility: [
			"Space toggles it. The indeterminate state is announced as mixed.",
			"Children become its label. Without children, pass aria-label or aria-labelledby.",
		],
	},
	"code-block": {
		title: "Code Block",
		description:
			"Code with copy, line numbers, marked lines, diffs, file tabs and a wrap toggle. Bring any highlighter.",
		accessibility: [
			"Code that scrolls is a named group with a tab stop. Several files follow the ARIA tabs pattern.",
			"Added and removed lines are ins and del elements with plus and minus signs, so color is never the only signal.",
			"Copying is announced. If the clipboard is blocked, the code is selected instead.",
			"Line numbers are not selected, copied or read out.",
		],
	},
	"color-picker": {
		title: "Color Picker",
		description:
			"Picks a colour from an area, sliders, swatches, the screen or a typed code.",
		accessibility: [
			"The area is one tab stop with two sliders. Left and Right set saturation, Up and Down set brightness.",
			"Hue and opacity are sliders, swatches are radio buttons, and each has a name.",
			"A code that cannot be read stays in the field, sets aria-invalid and shows its message in FieldError.",
		],
	},
	combobox: {
		title: "Combobox",
		description:
			"A text field that filters a list, fixed or loaded while typing, and can accept values outside it.",
		accessibility: [
			"Follows the ARIA combobox pattern with a listbox popup. Focus stays in the field while arrows move through the options.",
			"Alt and Down opens the list, Alt and Up or Escape closes it, Enter picks the highlighted option.",
			"Loading, empty and failed states are announced. loadingText, emptyText and errorText translate them.",
		],
	},
	"command-palette": {
		title: "Command Palette",
		description:
			"Finds and runs commands from the keyboard, with fuzzy search, groups, recent commands and nested pages.",
		accessibility: [
			"A combobox and listbox inside a modal dialog. Focus stays in the field while the arrow keys move through the commands.",
			"Enter runs a command or opens its page. Escape and Backspace in an empty field go back one page, and Escape closes the first page.",
			"The number of matches is announced politely. getCountLabel translates it.",
		],
	},
	"context-menu": {
		title: "Context Menu",
		description:
			"Actions for the thing under the pointer, with submenus, checkbox items and radio items.",
		accessibility: [
			"Opens on right click, Shift+F10 and the context menu key. The area needs something that takes focus.",
			"On touch, holding the area for half a second opens it. Moving or lifting the finger first cancels, so scrolling still works.",
			"Arrow keys, Home, End and typed letters move through the items. The forward arrow opens a submenu and the back arrow closes it.",
			"Name the menu with aria-label or aria-labelledby, and offer the same actions somewhere else on the page.",
		],
	},
	"data-grid": {
		title: "Data Grid",
		description:
			"A virtualized grid with cell navigation, editing, filters, row selection, and columns that resize, move and pin.",
		accessibility: [
			"Follows the ARIA grid pattern with one tab stop. Arrow keys, Home, End, Page Up, Page Down, Control+Home and Control+End move between cells.",
			"Enter or F2 edits a cell or enters its filter. Enter saves, Escape returns to the cell.",
			"On a column header, Alt with the left or right arrow resizes and Shift moves the column. Both are announced.",
			"With columnMenu, Alt with the down arrow opens a menu to sort, pin, move or hide the column. Every one of these also works by touch, and focus returns to the header.",
			"Shift+Space selects the current row and Control+A every row. Give controls inside cells tabIndex -1, then Enter reaches the first one.",
			"Only rows near the view are in the page, so the browser's find cannot see the rest. Offer filters for long lists.",
		],
	},
	"date-picker": {
		title: "Date Picker",
		description:
			"Takes a typed date in the reader's format, or one picked from a calendar.",
		accessibility: [
			"The button or Alt+Down opens a dialog with the calendar and focuses the chosen day.",
			"Picking a day or pressing Escape closes it and returns focus to the button.",
			"A date that cannot be used stays in the field, sets aria-invalid and shows its message in FieldError.",
		],
	},
	"date-range-picker": {
		title: "Date Range Picker",
		description:
			"Takes a start and an end date, typed or picked from one calendar.",
		accessibility: [
			"A group with two named fields and a calendar button. Pass aria-label or use FieldLabel to name it.",
			"Enter or Space on a day starts the range, and a second press ends it and closes the calendar.",
			"An end before the start is refused with its reason. Typing a later start clears the end.",
		],
	},
	dialog: {
		title: "Dialog",
		description: "A modal window for a focused task.",
		accessibility: [
			"Uses the dialog role with aria-modal, named by its title and described by its description.",
			"Focus moves inside on open, stays inside while open and returns to the trigger on close.",
			"Escape and a press outside close it.",
		],
	},
	divider: {
		title: "Divider",
		description: "A horizontal or vertical rule between sections.",
		accessibility: ["Renders hr with aria-orientation."],
	},
	drawer: {
		title: "Drawer",
		description:
			"A dialog that slides in from any side, modal or beside the page, with snap points for a bottom sheet.",
		accessibility: [
			"Uses the dialog role, named by its title. A modal drawer holds focus, and every drawer returns focus to its trigger.",
			"Escape closes it, and so does a press outside a modal drawer. Swiping it away works by touch and pen, so add a close button as well.",
			"With several snap points the handle is a button. Press it or use the arrow keys to change the height.",
			"With reduced motion it fades instead of sliding.",
		],
	},
	"dropdown-menu": {
		title: "Dropdown Menu",
		description:
			"Actions behind a button, with submenus, checkbox items, radio items and shortcuts.",
		accessibility: [
			"Arrow keys, Home, End and typed letters move through the items. Enter activates one.",
			"The forward arrow opens a submenu and the back arrow closes it. They swap in right-to-left text.",
			"Checkbox and radio items expose their checked state.",
		],
	},
	field: {
		title: "Field",
		description:
			"Connects a label, description and error message to a form control.",
		accessibility: [
			"The label names the control. The description and visible error are linked with aria-describedby.",
			"An invalid field sets aria-invalid on its control.",
		],
	},
	"file-upload": {
		title: "File Upload",
		description:
			"Takes files from a dialog or a drop, checks them and shows their progress.",
		accessibility: [
			"A native file input, so Enter or Space opens the dialog and the form submits the files.",
			"Refused files are named in an alert with the reason. Added, removed and finished files are announced.",
			"Each remove button is named after its file. Focus moves to the next one after a removal.",
		],
	},
	"hover-card": {
		title: "Hover Card",
		description: "A preview of what a link leads to, shown on hover or focus.",
		accessibility: [
			"Opens on hover and on keyboard focus, and describes its link while open. It never opens on touch, so keep essential content on the page.",
			"It stays open while the pointer moves towards it or rests on it, and while focus is inside it.",
			"Escape closes it without moving the pointer or focus.",
		],
	},
	"icon-button": {
		title: "Icon Button",
		description: "A square button that holds a single icon.",
		accessibility: [
			"aria-label is a required prop because the icon has no text.",
		],
	},
	input: {
		title: "Input",
		description: "A single-line text field.",
		accessibility: [
			"Needs a visible label. Inside Field the label, description and error are linked for you.",
		],
	},
	kbd: {
		title: "Kbd",
		description: "A key or key combination.",
		accessibility: [
			"Renders the kbd element. Name the action next to the keys.",
		],
	},
	layout: {
		title: "Layout",
		description:
			"Stack, Inline, Grid and Container primitives on the Canvas spacing scale.",
		accessibility: [
			"Renders plain div elements. Use the render prop when a landmark or list fits better.",
		],
	},
	link: {
		title: "Link",
		description: "An underlined link for running text.",
		accessibility: [
			"Renders an anchor and keeps its underline, so it stands out without colour.",
		],
	},
	"multi-select": {
		title: "Multi Select",
		description:
			"Picks several values from a searchable list and shows them as removable tags.",
		accessibility: [
			"Follows the ARIA combobox pattern with a multiselectable listbox that stays open while picking.",
			"Backspace in the empty field removes the last tag. Left moves to the tags, where Delete or Enter removes one.",
			"Removals are announced. getRemoveLabel and getRemovedMessage translate the texts.",
		],
	},
	"otp-input": {
		title: "OTP Input",
		description: "A one-time code field with one slot per character.",
		accessibility: [
			'A single text input with autocomplete="one-time-code" sits behind the slots.',
			"Pasting a full code fills every slot.",
		],
	},
	"navigation-menu": {
		title: "Navigation Menu",
		description:
			"Top-level site navigation, with links and buttons that open panels of links.",
		accessibility: [
			"Follows the disclosure navigation pattern: a labelled nav with lists, links and buttons, and no menu roles. Panels open on press, not on hover.",
			"Left and right arrows, Home and End move along the bar. Down enters an open panel, and up and down move through its links. Tab works everywhere.",
			"Escape closes a panel and returns focus to its button. Moving focus away or pressing a link closes it too.",
			"Links in closed panels are in the server HTML.",
		],
	},
	pagination: {
		title: "Pagination",
		description: "Moves through numbered pages.",
		accessibility: [
			'Renders a navigation landmark labelled Pagination. The current page carries aria-current="page".',
			"previousLabel, nextLabel and getPageLabel translate the accessible names.",
		],
	},
	"password-input": {
		title: "Password Input",
		description: "A password field with a button that shows the value.",
		accessibility: [
			"The toggle works from the keyboard. toggleLabel sets its accessible name.",
		],
	},
	popover: {
		title: "Popover",
		description: "A floating panel anchored to its trigger.",
		accessibility: [
			"Uses the dialog role, named by its title. The trigger exposes aria-expanded.",
			"Escape and a press outside close it. Escape returns focus to the trigger.",
		],
	},
	progress: {
		title: "Progress",
		description: "Linear or circular progress for a running task.",
		accessibility: [
			"Uses the progressbar role and requires aria-label or aria-labelledby.",
			"Without a value it omits aria-valuenow, which marks it as indeterminate.",
		],
	},
	"radio-group": {
		title: "Radio Group",
		description: "Picks one option from a short visible list.",
		accessibility: [
			"The group is one tab stop. Arrow keys move the choice and skip disabled options.",
			"Label the group with aria-label or aria-labelledby.",
		],
	},
	"search-input": {
		title: "Search Input",
		description: "A search field with a clear button.",
		accessibility: [
			"The clear button returns focus to the field. clearLabel sets its accessible name.",
		],
	},
	select: {
		title: "Select",
		description:
			"Picks one or several values from a list, with optional groups.",
		accessibility: [
			"Opens and moves from the keyboard. Escape closes it without changing the value.",
			"Focus returns to the trigger after a choice. Option groups are labelled.",
		],
	},
	sidebar: {
		title: "Sidebar",
		description:
			"App navigation that collapses to icons, with groups and nested items, and becomes a drawer on small screens.",
		accessibility: [
			"A labelled nav with lists. Set current on the item for the current page, so that it is announced.",
			"Sections follow the disclosure pattern. While the sidebar is collapsed they open their items in a popover instead.",
			"Collapsed items keep their names and show them in a tooltip on hover and focus.",
			"Below 768 pixels it is a modal drawer that holds focus, closes on Escape and returns focus to the trigger.",
		],
	},
	skeleton: {
		title: "Skeleton",
		description: "Holds the place of content that is still loading.",
		accessibility: [
			"Hidden from assistive technology. Mark the loading region with aria-busy.",
		],
	},
	slider: {
		title: "Slider",
		description:
			"Picks a number or a range by dragging or with the keyboard, along a row or a column.",
		accessibility: [
			"Arrow keys, Page Up, Page Down, Home and End move the thumb. Arrows follow the page direction.",
			"A vertical slider sets aria-orientation. Up raises the value in either orientation.",
			"Name each thumb of a range with thumbLabels.",
		],
	},
	sparkline: {
		title: "Sparkline",
		description: "A small line that shows the shape of recent values.",
		accessibility: [
			"Reads as one image named with its label and its lowest, highest and latest values.",
			"It has no tab stop, so write the latest value beside it as text.",
		],
	},
	spinner: {
		title: "Spinner",
		description: "Shows that work is in progress.",
		accessibility: [
			"Uses the status role with the label Loading. Pass aria-label to describe the task.",
		],
	},
	"status-strip": {
		title: "Status Strip",
		description:
			"The state of a service period by period, with a legend and a table view.",
		accessibility: [
			"The strip is a group named by its title and described by the number of periods in each state. It is one tab stop.",
			"Arrow keys, Home and End move between periods. Each one is named with its label, state and details.",
			"Every state has its own shape, so color is never the only signal.",
		],
	},
	stepper: {
		title: "Stepper",
		description:
			"Shows progress through ordered steps, in order or in any order, across or down.",
		accessibility: [
			'A labelled nav with an ordered list. The current step carries aria-current="step".',
			"Steps that can open are buttons. Steps still out of reach are plain text, and disabled steps are disabled buttons.",
			"Completed and failed steps say so in hidden text. completeLabel and errorLabel translate it.",
			"In narrow containers only the current label shows. The others stay readable for assistive technology.",
		],
	},
	surface: {
		title: "Surface",
		description: "A bordered box for related content, flat or raised.",
		accessibility: [
			"Renders a plain div. Use the render prop for an article, or for a section with a name.",
			"The edge is a real border, so it stays visible in forced colours.",
		],
	},
	switch: {
		title: "Switch",
		description: "Turns a setting on or off at once.",
		accessibility: [
			"Space toggles it.",
			"Children become its label. Without children, pass aria-label or aria-labelledby.",
		],
	},
	table: {
		title: "Table",
		description:
			"Rows and columns in a native table, with sorting, row selection, and loading and empty states.",
		accessibility: [
			"Renders a native table named by its caption or aria-label. The rowHeader column heads each row.",
			"Sorted columns carry aria-sort. The header checkbox is mixed while only some rows are selected.",
			"When the table is wider or taller than its frame, the frame takes focus so arrow keys can scroll it.",
		],
	},
	tabs: {
		title: "Tabs",
		description: "Switches between related panels in the same place.",
		accessibility: [
			"Arrow keys move between tabs and follow the orientation. Each panel is named by its tab.",
			"A disabled tab can take focus but never opens.",
		],
	},
	"tags-input": {
		title: "Tags Input",
		description:
			"Collects a list of short values, splits pasted lists and checks each value.",
		accessibility: [
			"Enter, a separator or leaving the field adds a tag. Backspace in the empty field removes the last one.",
			"Left moves to the tags, where Delete or Enter removes one. Removals are announced.",
			"A refused value stays in the field, sets aria-invalid and shows its message in FieldError.",
		],
	},
	text: {
		title: "Text",
		description: "Text and Heading on the Canvas type scale.",
		accessibility: [
			"The heading level sets the element. Size changes only the look, so keep levels in order.",
		],
	},
	textarea: {
		title: "Textarea",
		description:
			"A text field for several lines that can grow with its content.",
		accessibility: [
			"Needs a visible label. Inside Field the label, description and error are linked for you.",
		],
	},
	"time-picker": {
		title: "Time Picker",
		description:
			"Takes a typed time or one from a list, in the 12 or 24 hour clock of the locale.",
		accessibility: [
			"An editable combobox. Down opens the list of times, Enter picks one and Escape closes it.",
			"Typed times such as 1430, 2:30 pm or 9 are read when you press Enter or leave the field.",
			"A time that cannot be used stays in the field, sets aria-invalid and shows its message in FieldError.",
		],
	},
	toast: {
		title: "Toast",
		description: "Short messages that appear over the page and leave on time.",
		accessibility: [
			"Messages are announced politely and errors at once.",
			"Pointer hover and focus hold the timer. F6 moves to the newest toast and back.",
			"closeLabel names the close button.",
		],
	},
	tooltip: {
		title: "Tooltip",
		description: "A short hint for a control on hover or focus.",
		accessibility: [
			"Opens on keyboard focus, describes its control with aria-describedby and closes on Escape.",
		],
	},
	timeline: {
		title: "Timeline",
		description:
			"An activity feed with times and status markers, grouped by day or as one list.",
		accessibility: [
			"Renders ordered lists that read status, title, time and description in that order. Each day is a list named by its heading.",
			"Status markers have a name, so color is never the only signal. Set labels to translate them.",
			"Times are machine readable. Days and times follow the page language and the reader's time zone unless you set them.",
		],
	},
	"trend-chart": {
		title: "Trend Chart",
		description:
			"Lines or areas over time, with a limit, a legend, gaps for missing values and a table view.",
		accessibility: [
			"The chart is a group named by its title and described by its lowest, highest and latest values. It is one tab stop.",
			"Arrow keys, Home and End move between points. Each one is named with the values of every series, and Escape hides the tip.",
			"A pressed button swaps the chart for a table with the same numbers.",
			"In forced colors the lines differ by dash as well as by color.",
		],
	},
	"tree-view": {
		title: "Tree View",
		description:
			"Nested items that open in place, with single, multiple or checkbox selection and children that load on demand.",
		accessibility: [
			"Follows the ARIA tree pattern with one tab stop. Up and Down move, Right opens or enters, Left closes or returns to the parent.",
			"Home, End and typed letters jump, and * opens every branch beside the current one.",
			"With multiple selection, Space toggles, Shift extends and Control+A selects all. A checkbox branch is mixed while its children differ.",
			"A branch is busy while its children load. Loading and failure are announced.",
		],
	},
};
