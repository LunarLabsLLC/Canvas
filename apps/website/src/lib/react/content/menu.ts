import type { PropText } from "./entry";
import { offsets } from "./overlay";

export const menuItem: Record<string, PropText> = {
	label: "Text matched by typed letters, when the content is not plain text.",
	disabled: ["Stops the item from being activated.", "false"],
};

export const menuKeys: [string, string][] = [
	["ArrowUp, ArrowDown", "In the menu, moves between items."],
	["Home, End", "Moves to the first or last item."],
	["Letters", "Moves to a matching item."],
	["Enter, Space", "Activates the focused item."],
];

export const submenuKeys: [string, string][] = [
	["ArrowRight", "On a submenu item, opens the submenu."],
	["ArrowLeft", "In a submenu, closes it."],
];

export const menuContent: Record<string, PropText> = {
	finalFocus: ["Where focus goes on close.", '"trigger"'],
	keepMounted: "Keeps the menu in the DOM while closed.",
};

export const menuLoop: Record<string, PropText> = {
	loop: "Wraps arrow movement from the last item to the first.",
};

export const menuItems = (
	prefix: string,
): Record<string, Record<string, PropText>> => ({
	[`${prefix}Item`]: {
		...menuItem,
		closeOnSelect: ["Whether activating it closes the menu.", "true"],
		value: "Written to data-value on the item.",
		destructive: "Colours the item as a risky action.",
		shortcut: 'Shows a key hint such as "mod+k". It does not bind the key.',
		onSelect:
			"Called when activated. event.preventDefault() keeps the menu open.",
	},
	[`${prefix}CheckboxItem`]: {
		...menuItem,
		closeOnSelect: ["Whether activating it closes the menu.", "false"],
		value: "Identifies the item's state within the menu.",
		checked: "Controlled state.",
		defaultChecked: "Starting state when uncontrolled.",
		onCheckedChange: "Called before the state changes.",
	},
	[`${prefix}RadioGroup`]: {
		name: "Identifies the group's state within the menu.",
		value: "Controlled selection.",
		defaultValue: "Starting selection when uncontrolled.",
		onValueChange: "Called before the selection changes.",
	},
	[`${prefix}RadioItem`]: {
		...menuItem,
		closeOnSelect: ["Whether activating it closes the menu.", "false"],
		value: "Value this item stands for.",
	},
	[`${prefix}Group`]: {},
	[`${prefix}Label`]: {},
	[`${prefix}Separator`]: {},
	[`${prefix}Sub`]: { children: `A ${prefix}SubTrigger and its content.` },
	[`${prefix}SubTrigger`]: menuItem,
	[`${prefix}SubContent`]: {
		side: "Side of the item it opens on. It flips when there is no room.",
		align: ["Alignment along that side.", '"start"'],
		sideOffset: ["Gap from the item, in pixels.", "4"],
		...offsets,
		alignOffset: "Shift along the alignment axis, in pixels.",
		...menuContent,
	},
});
