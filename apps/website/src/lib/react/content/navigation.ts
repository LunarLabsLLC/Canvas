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
	"navigation-menu": {
		html: "navigation-menu",
		pattern: {
			name: "Disclosure navigation menu",
			url: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/",
		},
		keyboard: [
			["Tab, Shift+Tab", "Moves through the buttons and links."],
			["Enter, Space", "On a button, opens or closes its panel."],
			["ArrowLeft, ArrowRight", "Moves along the bar."],
			["ArrowDown", "On the button of an open panel, moves to its first link."],
			["ArrowUp, ArrowDown", "In a panel, moves through its links."],
			["Home, End", "Moves to the first or last item of the bar or panel."],
			["Escape", "Closes the panel and returns focus to its button."],
		],
		parts: {
			NavigationMenu: {
				value: "Controlled value of the open item. null closes every panel.",
				defaultValue: "Item that starts open when uncontrolled.",
				onValueChange: "Called before the open item changes.",
			},
			NavigationMenuItem: {
				value: "Names the item for value and onValueChange.",
			},
			NavigationMenuTrigger: {},
			NavigationMenuPanel: {
				side: [
					"Side of the button it opens on. It flips when there is no room.",
					'"bottom"',
				],
				align: "Alignment along that side.",
				sideOffset: "Gap from the button, in pixels.",
				alignOffset: ["Shift along the alignment axis, in pixels.", "0"],
				collisionPadding: [
					"Space kept from the viewport edge, in pixels.",
					"8",
				],
			},
			NavigationMenuLink: {
				current: "Marks the link to the current page.",
				description: "A line of text below the label.",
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
	sidebar: {
		html: "sidebar",
		pattern: apg("Disclosure", "disclosure"),
		keyboard: [
			["Tab, Shift+Tab", "Moves through the links and buttons."],
			["Enter", "Follows the focused link."],
			["Enter, Space", "On a section, shows or hides its items."],
			["Enter, Space", "On the trigger, collapses or expands the sidebar."],
			["Escape", "Closes the drawer or an open popover of nested items."],
		],
		parts: {
			SidebarProvider: {
				children: "The sidebar, its triggers and the page.",
				collapsed: "Controlled collapsed state.",
				defaultCollapsed: "Whether it starts collapsed when uncontrolled.",
				onCollapsedChange:
					"Called before it collapses or expands. Save the state here.",
			},
			Sidebar: {
				"aria-label": "Accessible name of the navigation and of the drawer.",
			},
			SidebarTrigger: {},
			SidebarHeader: {},
			SidebarBody: {},
			SidebarFooter: {},
			SidebarLabel: {},
			SidebarGroup: { label: "Heading of the group. It names the list." },
			SidebarItem: {
				icon: "Shown before the label, and alone while collapsed. Give one to every top-level item.",
				current: "Marks the link to the current page.",
			},
			SidebarSection: {
				label: "Text of the button and name of the nested list.",
				icon: "Shown before the label, and alone while collapsed.",
				open: "Controls whether the nested items show.",
				defaultOpen: "Whether they start shown when uncontrolled.",
				onOpenChange: "Called before the nested items show or hide.",
				children: "The nested items.",
			},
		},
		usage:
			"Canvas does not store the collapsed state. Save it in onCollapsedChange, and pass it back as defaultCollapsed or collapsed. Put a SidebarTrigger outside the sidebar too, because the sidebar is a closed drawer below 768 pixels.",
	},
	stepper: {
		html: "stepper",
		keyboard: [
			["Tab, Shift+Tab", "Moves through the steps that can open."],
			["Enter, Space", "Opens the focused step."],
		],
		parts: {
			Stepper: {
				steps:
					"The steps in order. Each has a label and can have a description and the flags complete, error and disabled.",
				step: "Controlled current step, starting at 1. Without onStepChange the steps are plain text.",
				defaultStep: "Starting step when uncontrolled.",
				onStepChange: "Called before the current step changes.",
				linear:
					"Opens a step only once every step before it is complete. Turn it off to allow any order.",
				orientation: "Direction of the steps.",
				completeLabel: "Hidden text that marks a completed step.",
				errorLabel: "Hidden text that marks a step with an error.",
			},
		},
		variants: { free: "Any order", vertical: "Vertical" },
		usage:
			"In a linear stepper the steps before the current one count as complete unless you set complete yourself. Without linear, set complete on each finished step. Set step to one more than the number of steps to show that everything is done.",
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
