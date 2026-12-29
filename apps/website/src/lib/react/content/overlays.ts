import { apg, type Docs } from "./entry";
import { menuContent, menuItem, menuItems, menuKeys, menuLoop } from "./menu";
import {
	modalContent,
	offsets,
	openState,
	outsidePress,
	placement,
} from "./overlay";

const modalKeys: [string, string][] = [
	["Enter, Space", "On the trigger, opens it."],
	["Tab, Shift+Tab", "Moves through the controls and wraps inside."],
	["Escape", "Closes it and returns focus to the trigger."],
];

export const overlays: Record<string, Docs> = {
	"alert-dialog": {
		html: "dialog",
		pattern: apg("Alert dialog", "alertdialog"),
		keyboard: modalKeys,
		parts: {
			AlertDialog: openState,
			AlertDialogTrigger: {},
			AlertDialogClose: {},
			AlertDialogTitle: {},
			AlertDialogDescription: {},
			AlertDialogContent: modalContent,
			AlertDialogActions: {},
		},
		usage:
			"Give each AlertDialogClose a value and read details.returnValue in onOpenChange to tell which one was pressed.",
	},
	"command-palette": {
		html: "command-palette",
		pattern: apg("Combobox", "combobox"),
		keyboard: [
			["ArrowUp, ArrowDown", "Moves through the enabled commands and wraps."],
			["Enter", "Runs the active command or opens its page."],
			["Escape", "Goes back one page. On the first page, closes the palette."],
			["Backspace", "In an empty field, goes back one page."],
		],
		parts: {
			CommandPalette: { ...openState, ...outsidePress },
			CommandPaletteTrigger: {},
			CommandPaletteContent: {
				items:
					"Commands and groups. A command with its own items opens them as a page.",
				placeholder: [
					"Hint and accessible name of the field.",
					'"Search commands"',
				],
				emptyMessage: ["Shown when nothing matches.", '"No matching commands"'],
				backLabel: ["Accessible name of the back button.", '"Back"'],
				recentLabel: ["Heading of the recent commands.", '"Recent"'],
				getCountLabel: "Announces the number of matches. Use it to translate.",
				recent: "Controlled ids of recent commands, newest first.",
				defaultRecent: "Starting ids of recent commands when uncontrolled.",
				onRecentChange:
					"Called when a command runs, before it joins the recent ones. Save the ids here.",
				recentLimit: "Most recent commands kept.",
				"aria-label": "Accessible name of the dialog.",
				finalFocus: modalContent.finalFocus ?? "",
			},
		},
		usage:
			'useCommandShortcut(run, shortcut) calls run when the shortcut is pressed anywhere on the page. The shortcut is "mod+k" unless you pass another: Command on Apple devices, Control elsewhere. A command takes id, label, keywords, shortcut, disabled, closeOnSelect, onSelect, items and placeholder.',
	},
	"context-menu": {
		html: "menu",
		pattern: apg("Menu", "menubar"),
		keyboard: [
			["Shift+F10, ContextMenu", "Opens the menu for the focused element."],
			...menuKeys,
			["ArrowRight", "On a submenu item, opens the submenu."],
			["ArrowLeft", "In a submenu, closes it."],
			["Escape", "Closes the menu and returns focus."],
		],
		parts: {
			ContextMenu: {
				children: openState.children ?? "",
				onOpenChange: openState.onOpenChange ?? "",
				dismissible: openState.dismissible ?? "",
				...outsidePress,
				...menuLoop,
			},
			ContextMenuTrigger: {},
			ContextMenuContent: {
				"aria-label":
					"Accessible name of the menu, unless aria-labelledby is set.",
				"aria-labelledby": "Id of the element that names the menu.",
				side: [
					"Side of the pointer it opens on. It flips when there is no room.",
					'"bottom"',
				],
				align: ["Alignment along that side.", '"start"'],
				sideOffset: "Gap from the pointer, in pixels.",
				...offsets,
				alignOffset: "Shift along the alignment axis, in pixels.",
				...menuContent,
			},
			...menuItems("ContextMenu"),
			ContextMenuSub: { children: "A ContextMenuSubTrigger and its content." },
			ContextMenuSubTrigger: menuItem,
			ContextMenuSubContent: {
				side: "Side of the item it opens on. It flips when there is no room.",
				align: ["Alignment along that side.", '"start"'],
				sideOffset: ["Gap from the item, in pixels.", "4"],
				...offsets,
				alignOffset: "Shift along the alignment axis, in pixels.",
				...menuContent,
			},
		},
		variants: { choices: "Checkbox and radio items" },
		usage:
			"The trigger is the area that answers to a right click. It needs something inside that takes focus, so the menu can open from the keyboard.",
	},
	dialog: {
		html: "dialog",
		pattern: apg("Dialog (modal)", "dialog-modal"),
		keyboard: modalKeys,
		parts: {
			Dialog: { ...openState, ...outsidePress },
			DialogTrigger: {},
			DialogClose: {},
			DialogTitle: {},
			DialogDescription: {},
			DialogContent: { ...modalContent, size: "Width of the panel." },
			DialogBody: {},
			DialogActions: {},
		},
		variants: { sizes: "Sizes" },
	},
	drawer: {
		html: "drawer",
		pattern: apg("Dialog (modal)", "dialog-modal"),
		keyboard: [
			...modalKeys,
			["ArrowUp, ArrowDown", "On the handle, moves between snap points."],
			["Enter, Space", "On the handle, moves to the next snap point."],
		],
		parts: {
			Drawer: {
				...openState,
				dismissible:
					"Whether Escape, a press outside and a swipe can close it.",
				closeOnOutsidePress: "Whether a press outside closes it.",
				modal:
					"Dims the page and holds focus. Set it to false to keep the page usable.",
				snapPoints:
					"Heights a bottom sheet can rest at, as fractions of the screen height.",
				snapPoint: "Controlled snap point.",
				defaultSnapPoint:
					"Starting snap point when uncontrolled. The lowest one when omitted.",
				onSnapPointChange: "Called before the snap point changes.",
			},
			DrawerTrigger: {},
			DrawerClose: {},
			DrawerTitle: {},
			DrawerDescription: {},
			DrawerContent: {
				...modalContent,
				side: "Side of the screen it slides in from.",
			},
			DrawerHandle: {},
			DrawerHeader: {},
			DrawerBody: {},
			DrawerActions: {},
		},
		variants: { sheet: "Bottom sheet", beside: "Beside the page" },
		usage:
			"Swiping it away works by touch and pen. In a bottom sheet, swipe from the handle or the header, because the body scrolls.",
	},
	"dropdown-menu": {
		html: "menu",
		pattern: apg("Menu button", "menu-button"),
		keyboard: [
			[
				"Enter, Space, ArrowDown",
				"On the trigger, opens the menu on the first item.",
			],
			["ArrowUp", "On the trigger, opens the menu on the last item."],
			...menuKeys,
			["Escape", "Closes the menu and returns focus to the trigger."],
			["Tab", "Closes the menu and moves on."],
		],
		parts: {
			DropdownMenu: {
				...openState,
				...outsidePress,
				...menuLoop,
			},
			DropdownMenuTrigger: {},
			DropdownMenuContent: {
				side: [
					"Side of the trigger it opens on. It flips when there is no room.",
					'"bottom"',
				],
				align: "Alignment along that side.",
				sideOffset: ["Gap from the trigger, in pixels.", "4"],
				...offsets,
				...menuContent,
			},
			...menuItems("DropdownMenu"),
		},
		variants: { choices: "Checkbox and radio items" },
	},
	"hover-card": {
		html: "popover",
		pattern: apg("Tooltip", "tooltip"),
		keyboard: [
			["Tab", "Focusing the link opens the card. Tab again moves into it."],
			["Escape", "Closes the card."],
		],
		parts: {
			HoverCard: {
				children: openState.children ?? "",
				open: openState.open ?? "",
				defaultOpen: openState.defaultOpen ?? "",
				onOpenChange: openState.onOpenChange ?? "",
				delay: "Wait before opening, in milliseconds.",
				closeDelay: "Wait before closing, in milliseconds.",
			},
			HoverCardTrigger: {},
			HoverCardContent: {
				...placement('"bottom"', '"center"'),
				sideOffset: "Gap from the link, in pixels.",
				...offsets,
			},
		},
		usage:
			"Place HoverCardContent right after its trigger, so Tab reaches the links inside. It renders a div. Inside a paragraph, pass render with a span.",
	},
	popover: {
		html: "popover",
		keyboard: [
			["Enter, Space", "On the trigger, opens or closes it."],
			["Tab", "Moves through the panel. Leaving it closes it."],
			["Escape", "Closes it and returns focus to the trigger."],
		],
		parts: {
			Popover: { ...openState, ...outsidePress },
			PopoverTrigger: {},
			PopoverClose: {},
			PopoverTitle: {},
			PopoverDescription: {},
			PopoverContent: {
				...placement('"bottom"', '"center"'),
				sideOffset: "Gap from the trigger, in pixels.",
				...offsets,
				...modalContent,
				keepMounted: "Keeps the content in the DOM while closed.",
			},
		},
		variants: { placement: "Placement" },
	},
	toast: {
		html: "toast",
		keyboard: [
			["F6", "Moves focus to the newest toast, and back again."],
			["Tab", "Moves through the toasts and their buttons."],
			["Escape", "Dismisses the focused toast."],
		],
		parts: {
			Toaster: {
				toaster: "Queue to show. Make your own with createToaster().",
				side: "Edge of the screen the stack sits on.",
				align: "Position along that edge.",
				maxVisible: "Most toasts shown at once. Others wait their turn.",
				expanded: "Keeps the stack fanned out.",
				shortcut: "Key that moves focus to the toasts. null turns it off.",
				pauseOnHover: "Holds timers while the pointer is over the stack.",
				pauseOnWindowBlur: "Holds timers while the window is not focused.",
				closeLabel: "Accessible name of each close button.",
			},
		},
		variants: { types: "Types", promise: "Promise" },
		usage:
			"Render one Toaster, then call toast(), toast.success(), toast.error(), toast.info(), toast.warning(), toast.loading() or toast.promise() from anywhere. toast.update() and toast.dismiss() change what is showing.",
	},
	tooltip: {
		html: "tooltip",
		pattern: apg("Tooltip", "tooltip"),
		keyboard: [
			["Tab", "Focusing the control shows the tooltip."],
			["Escape", "Hides it."],
		],
		parts: {
			Tooltip: {
				content: "Text of the tooltip.",
				children:
					"The control it describes. It must accept a ref and DOM props.",
				...placement('"top"', '"center"'),
				side: "Side of the control it opens on. It flips when there is no room.",
				sideOffset: "Gap from the control, in pixels.",
				...offsets,
				open: "Controls whether it shows.",
				defaultOpen: "Whether it starts shown.",
				onOpenChange: "Called before it shows or hides.",
				delay: "Wait before showing on hover, in milliseconds.",
				closeDelay: "Wait before hiding, in milliseconds.",
				disabled: "Stops it from showing.",
				type: "label names the control, description adds to its name. Chosen from the control when omitted.",
			},
		},
		variants: { sides: "Sides" },
		usage:
			"Keep essential information out of tooltips. They do not open on touch.",
	},
};
