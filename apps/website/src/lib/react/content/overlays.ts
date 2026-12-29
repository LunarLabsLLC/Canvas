import { apg, type Docs, type PropText } from "./entry";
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

const item: Record<string, PropText> = {
	label: "Text matched by typed letters, when the content is not plain text.",
	disabled: ["Stops the item from being activated.", "false"],
};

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
	"dropdown-menu": {
		html: "menu",
		pattern: apg("Menu button", "menu-button"),
		keyboard: [
			[
				"Enter, Space, ArrowDown",
				"On the trigger, opens the menu on the first item.",
			],
			["ArrowUp", "On the trigger, opens the menu on the last item."],
			["ArrowUp, ArrowDown", "In the menu, moves between items."],
			["Home, End", "Moves to the first or last item."],
			["Letters", "Moves to a matching item."],
			["Enter, Space", "Activates the focused item."],
			["Escape", "Closes the menu and returns focus to the trigger."],
			["Tab", "Closes the menu and moves on."],
		],
		parts: {
			DropdownMenu: {
				...openState,
				...outsidePress,
				loop: "Wraps arrow movement from the last item to the first.",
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
				finalFocus: ["Where focus goes on close.", '"trigger"'],
				keepMounted: "Keeps the menu in the DOM while closed.",
			},
			DropdownMenuItem: {
				...item,
				closeOnSelect: ["Whether activating it closes the menu.", "true"],
				value: "Written to data-value on the item.",
				destructive: "Colours the item as a risky action.",
				shortcut: 'Shows a key hint such as "mod+k". It does not bind the key.',
				onSelect:
					"Called when activated. event.preventDefault() keeps the menu open.",
			},
			DropdownMenuCheckboxItem: {
				...item,
				closeOnSelect: ["Whether activating it closes the menu.", "false"],
				value: "Identifies the item's state within the menu.",
				checked: "Controlled state.",
				defaultChecked: "Starting state when uncontrolled.",
				onCheckedChange: "Called before the state changes.",
			},
			DropdownMenuRadioGroup: {
				name: "Identifies the group's state within the menu.",
				value: "Controlled selection.",
				defaultValue: "Starting selection when uncontrolled.",
				onValueChange: "Called before the selection changes.",
			},
			DropdownMenuRadioItem: {
				...item,
				closeOnSelect: ["Whether activating it closes the menu.", "false"],
				value: "Value this item stands for.",
			},
			DropdownMenuGroup: {},
			DropdownMenuLabel: {},
			DropdownMenuSeparator: {},
		},
		variants: { choices: "Checkbox and radio items" },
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
