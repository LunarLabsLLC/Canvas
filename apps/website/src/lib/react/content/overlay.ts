import type { PropText } from "./entry";

export const openChange: Record<string, PropText> = {
	open: "Controls whether it is open.",
	defaultOpen: ["Whether it starts open when uncontrolled.", "false"],
	onOpenChange:
		"Called before the open state changes. details.reason says why, and details.cancel() keeps the current state.",
};

export const openState: Record<string, PropText> = {
	children: "The trigger and content parts.",
	...openChange,
	dismissible: ["Whether Escape and an outside press can close it.", "true"],
};

export const outsidePress: Record<string, PropText> = {
	closeOnOutsidePress: [
		"Whether a press outside closes it. Escape is not affected.",
		"true",
	],
};

export const modalContent: Record<string, PropText> = {
	initialFocus: [
		'Where focus goes on open: "auto" picks the first tabbable element. Also takes a selector, an element or a function.',
		'"auto"',
	],
	finalFocus: ["Where focus goes on close.", '"trigger"'],
	keepMounted: ["Keeps the content in the DOM while closed.", "false"],
};

export const placement = (
	side: string,
	align: string,
): Record<string, PropText> => ({
	side: [
		"Side of the trigger it opens on. It flips when there is no room.",
		side,
	],
	align: ["Alignment along that side.", align],
});

export const offsets: Record<string, PropText> = {
	alignOffset: ["Shift along the alignment axis, in pixels.", "0"],
	collisionPadding: ["Space kept from the viewport edge, in pixels.", "8"],
};
