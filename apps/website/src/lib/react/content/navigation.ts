import { apg, type Docs } from "./entry";

export const navigation: Record<string, Docs> = {
	breadcrumbs: {
		html: "breadcrumbs",
		pattern: apg("Breadcrumb", "breadcrumb"),
		keyboard: [
			["Tab", "Moves through the links."],
			["Enter", "Follows the focused link."],
		],
		parts: {
			Breadcrumbs: {},
			Breadcrumb: {
				current: "Marks the current page and renders it as text, not a link.",
			},
		},
	},
	pagination: {
		html: "pagination",
		keyboard: [
			["Tab", "Moves through the controls."],
			["Enter", "Goes to the focused page."],
			["Space", "On buttons, goes to the focused page."],
		],
		parts: {
			Pagination: {
				page: "Controlled page, starting at 1.",
				defaultPage: "Starting page when uncontrolled.",
				onPageChange: "Called before the page changes.",
				pageCount: "Number of pages. Set it, or set total and pageSize.",
				total: "Number of records, used to work out pageCount.",
				pageSize: "Records on each page.",
				siblings: "Pages shown on each side of the current one.",
				boundaries: "Pages always shown at the start and the end.",
				getHref: "Turns the controls into links with these addresses.",
				disabled: "Disables every control.",
				previousLabel: "Accessible name of the previous control.",
				nextLabel: "Accessible name of the next control.",
				getPageLabel: "Accessible name of each page control.",
			},
		},
		variants: { links: "Links" },
	},
	tabs: {
		html: "tabs",
		pattern: apg("Tabs", "tabs"),
		keyboard: [
			["Tab", "Moves into the tab list, then on to the panel."],
			["ArrowLeft, ArrowRight", "Moves between horizontal tabs."],
			["ArrowUp, ArrowDown", "Moves between vertical tabs."],
			["Home, End", "Moves to the first or last tab."],
			["Enter, Space", "Opens the focused tab when activation is manual."],
		],
		parts: {
			Tabs: {
				value: "Controlled open tab.",
				defaultValue:
					"Starting tab when uncontrolled. null opens the first enabled tab.",
				onValueChange: "Called before the open tab changes.",
				orientation: "Direction of the list and of the arrow keys.",
				activation:
					"automatic opens a tab on focus. manual waits for Enter, Space or a press.",
				loop: "Wraps arrow movement from the last tab to the first.",
			},
			TabsList: {},
			TabsTab: {
				value: "Value that links the tab to its panel.",
				disabled: "Stops the tab from opening. It can still take focus.",
			},
			TabsPanel: {
				value: "Value of the tab that shows this panel.",
				keepMounted: "Keeps the panel in the DOM while hidden.",
			},
		},
		variants: { vertical: "Vertical" },
	},
};
