import type { Metadata } from "./metadata";

export const cssMetadata: Record<string, Metadata> = {
	base: {
		title: "Base styles",
		description:
			"Cascade layers, reset, design tokens and document type for every other Canvas style.",
		accessibility: [
			"Draws a 2px focus ring on every element that matches :focus-visible.",
			"Follows the system colour scheme until data-theme is set.",
		],
	},
	affix: {
		title: "Affix styles",
		description: "Places a glyph or button inside the edges of an input.",
		accessibility: [
			"Hide decorative glyphs with aria-hidden and give each button an accessible name.",
		],
	},
	avatar: {
		title: "Avatar styles",
		description: "A round image or initials in three sizes.",
		accessibility: [
			'Name it once, with alt text or role="img" and aria-label.',
		],
	},
	badge: {
		title: "Badge styles",
		description: "A short status label in five tones.",
		accessibility: ["State the status in text as well as colour."],
	},
	breadcrumbs: {
		title: "Breadcrumb styles",
		description: "An ordered list of links with separators.",
		accessibility: [
			'Wrap the list in a labelled nav and set aria-current="page" on the last entry.',
		],
	},
	button: {
		title: "Button styles",
		description: "Four button variants, three sizes, icon and busy states.",
		accessibility: [
			'Set aria-busy="true" while work runs. It hides the label visually and keeps it for screen readers.',
			"Disabled and aria-disabled look the same. Only the native attribute stops activation.",
		],
	},
	calendar: {
		title: "Calendar styles",
		description: "A month grid with selected days, ranges and today.",
		accessibility: [
			"Styles aria-selected, aria-current and aria-disabled on the days. Arrow keys need script or the Calendar component.",
		],
	},
	card: {
		title: "Card styles",
		description: "A bordered surface, flat or raised.",
		accessibility: ["Use article or section with a heading for its content."],
	},
	chart: {
		title: "Chart styles",
		description:
			"The plot, axes, legend, lines, bars and tips that charts are made of.",
		accessibility: [
			"Styles only. Name and describe the plot in words, and offer its numbers as a table.",
		],
	},
	checkbox: {
		title: "Checkbox styles",
		description: "Checked, mixed, invalid and disabled checkbox states.",
		accessibility: [
			'Works on a native checkbox or role="checkbox" with aria-checked.',
		],
	},
	code: {
		title: "Code styles",
		description:
			"A code frame with a header, line numbers, marked and changed lines, and syntax colors.",
		accessibility: [
			"Give code that scrolls a tab stop, a group role and a name.",
			"Use ins, del and mark for changed and marked lines, and put the sign in data-gutter.",
		],
	},
	color: {
		title: "Color picker styles",
		description:
			"A saturation and brightness area, hue and opacity tracks, and swatches.",
		accessibility: [
			"Styles only. Dragging and arrow keys need script or the ColorPicker component.",
		],
	},
	"command-palette": {
		title: "Command palette styles",
		description: "A search row above a scrolling list of commands.",
		accessibility: [
			"Styles only. Searching, arrow keys and the active option need script or the Command Palette component.",
		],
	},
	"data-grid": {
		title: "Data grid styles",
		description:
			"Grid rows with pinned cells, column resizers, filters and cell editors.",
		accessibility: [
			"Styles only. Grid roles, cell focus and editing need script or the Data Grid component.",
		],
	},
	dialog: {
		title: "Dialog styles",
		description: "A centred modal surface and its backdrop.",
		accessibility: [
			"Use the dialog element with showModal() for focus containment, and label it.",
		],
	},
	divider: {
		title: "Divider styles",
		description: "A horizontal or vertical rule.",
		accessibility: ["Use hr for a thematic break and hide decorative rules."],
	},
	drawer: {
		title: "Drawer styles",
		description:
			"A panel fixed to one side of the screen, with a header, a scrolling body and a row of actions.",
		accessibility: [
			"Use a native dialog with showModal, or name the panel yourself. Swiping and snap points need script or the Drawer component.",
		],
	},
	field: {
		title: "Field styles",
		description: "Label, description, error and choice layout for controls.",
		accessibility: [
			"Link the label with for, and the description and error with aria-describedby.",
		],
	},
	glyph: {
		title: "Glyph styles",
		description: "Small control glyphs drawn with a CSS mask.",
		accessibility: [
			"Hide glyphs with aria-hidden and name the control instead.",
		],
	},
	input: {
		title: "Input styles",
		description: "Text fields and text areas with invalid and disabled states.",
		accessibility: [
			"Pair with a visible label. aria-invalid switches on the error border.",
		],
	},
	kbd: {
		title: "Kbd styles",
		description: "A keyboard key label.",
		accessibility: ["Apply it to the kbd element."],
	},
	layout: {
		title: "Layout styles",
		description: "Stack, inline, grid and container with token spacing.",
		accessibility: ["Keep the reading order in the markup."],
	},
	link: {
		title: "Link styles",
		description: "An underlined link for running text.",
		accessibility: ["Keeps its underline, so links stand out without colour."],
	},
	menu: {
		title: "Menu styles",
		description: "A floating list of actions or options.",
		accessibility: [
			"Styles only. Menu roles, arrow keys and focus need script or the Dropdown Menu component.",
		],
	},
	otp: {
		title: "OTP styles",
		description: "One slot per character of a one-time code.",
		accessibility: [
			"Styles only. Keep one real input with autocomplete one-time-code behind the slots.",
		],
	},
	"navigation-menu": {
		title: "Navigation menu styles",
		description:
			"A row of site links and buttons, with panels of links below the buttons.",
		accessibility: [
			"Styles only. Opening, dismissal and arrow keys need script or the Navigation Menu component.",
			'Set aria-current="page" on the link to the current page. The button above its panel is tinted to match.',
		],
	},
	pagination: {
		title: "Pagination styles",
		description: "A row of page links with a marked current page.",
		accessibility: [
			'Wrap the list in a labelled nav and set aria-current="page" on the current link.',
		],
	},
	popover: {
		title: "Popover styles",
		description: "A floating panel with a title and description.",
		accessibility: [
			"Styles only. Focus and dismissal need script or the Popover component.",
		],
	},
	progress: {
		title: "Progress styles",
		description: "Linear and circular progress.",
		accessibility: [
			'Use role="progressbar" with a name. Leave out aria-valuenow while the length is unknown.',
		],
	},
	radio: {
		title: "Radio styles",
		description: "Checked, invalid and disabled radio states.",
		accessibility: [
			'Works on a native radio or role="radio" with aria-checked. Group radios in a fieldset with a legend.',
		],
	},
	"scroll-edges": {
		title: "Scroll edge styles",
		description:
			"Fades at the sides of a scroll area that show there is more to see.",
		accessibility: [
			"The fades are decoration. Give the scroll area itself a tab stop, a role and a name.",
		],
	},
	select: {
		title: "Select styles",
		description: "The trigger that opens a list of options.",
		accessibility: [
			"Styles a button with aria-expanded. The list needs script or the Select component.",
		],
	},
	shell: {
		title: "Input shell styles",
		description: "One input border around tags, several inputs or a button.",
		accessibility: [
			"The border shows focus, invalid and disabled states of the input inside. Name each input on its own.",
		],
	},
	sidebar: {
		title: "Sidebar styles",
		description:
			"A column of grouped links with icons, a collapsed state and indented nested lists.",
		accessibility: [
			"Styles only. Collapsing, sections and the drawer on small screens need script or the Sidebar component.",
			'Set aria-current="page" on the link to the current page.',
		],
	},
	skeleton: {
		title: "Skeleton styles",
		description: "A pulsing placeholder that holds still with reduced motion.",
		accessibility: ["Hide it with aria-hidden and mark the region aria-busy."],
	},
	slider: {
		title: "Slider styles",
		description: "Track, fill and thumbs for one value or a range.",
		accessibility: [
			"Styles only. Thumb roles and keyboard steps need script or the Slider component.",
		],
	},
	sparkline: {
		title: "Sparkline styles",
		description: "A small line with a dot on its latest value.",
		accessibility: [
			"Give it an image role and a name with the lowest, highest and latest value.",
		],
	},
	spinner: {
		title: "Spinner styles",
		description: "A turning ring that pulses with reduced motion.",
		accessibility: ["Announce the task in text and hide the ring."],
	},
	"status-strip": {
		title: "Status strip styles",
		description: "A row of cells with a shape and a colour for each state.",
		accessibility: [
			"Keep the legend, and describe the periods that were not operational in words.",
		],
	},
	stepper: {
		title: "Stepper styles",
		description:
			"Numbered steps joined by a line that fills with progress, across or down.",
		accessibility: [
			'Use an ordered list in a labelled nav and set aria-current="step" on the current step.',
			"Say in text that a step is completed or has an error.",
		],
	},
	switch: {
		title: "Switch styles",
		description: "On, off, invalid and disabled switch states.",
		accessibility: [
			'Works on a native checkbox with role="switch" or on role="switch" with aria-checked.',
		],
	},
	table: {
		title: "Table styles",
		description:
			"Rows with a sticky header, sort buttons, selected rows and a scroll frame.",
		accessibility: [
			"Use a native table with a caption and scoped headers. Set aria-sort on the sorted column.",
			"Give a frame that scrolls a tab stop and a name.",
		],
	},
	tabs: {
		title: "Tab styles",
		description: "Tab list, sliding indicator and panels in two orientations.",
		accessibility: [
			"Styles only. Tab roles and arrow keys need script or the Tabs component.",
		],
	},
	tags: {
		title: "Tag styles",
		description: "Short removable values inside a grouped input.",
		accessibility: [
			"Give each remove button a name that includes its tag, such as Remove production.",
		],
	},
	text: {
		title: "Text styles",
		description: "The Canvas type scale, weights and tones as classes.",
		accessibility: ["Pick heading elements by structure and classes by size."],
	},
	toast: {
		title: "Toast styles",
		description: "A stack of messages above the page.",
		accessibility: [
			"Styles only. Announce messages with a live region or use the Toast component.",
		],
	},
	tooltip: {
		title: "Tooltip styles",
		description: "A small high-contrast hint.",
		accessibility: [
			"Styles only. Link it to its control with aria-describedby and show it on focus.",
		],
	},
	timeline: {
		title: "Timeline styles",
		description:
			"Dated entries joined by a line, with status markers and day headings.",
		accessibility: [
			"Styles only. Use an ordered list, a time element for each date and a name for each status marker.",
		],
	},
	tree: {
		title: "Tree styles",
		description:
			"Indented rows with guides, chevrons, icons, details and load errors.",
		accessibility: [
			"Styles only. Tree roles, arrow keys and typeahead need script or the Tree View component.",
		],
	},
	upload: {
		title: "Upload styles",
		description: "A drop zone and a list of files with progress.",
		accessibility: [
			"The zone is a label around a native file input and shows its focus, invalid and disabled states.",
		],
	},
};
