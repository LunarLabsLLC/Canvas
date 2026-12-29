import { apg, type Docs, type PropText } from "./entry";

const type: Record<string, PropText> = {
	size: "Step on the Canvas type scale.",
	weight: "Font weight token.",
	tone: "Semantic text colour.",
	truncate: ["Cuts overflowing text to one line with an ellipsis.", "false"],
};

const layout: Record<string, PropText> = {
	gap: "Space between children, as a Canvas spacing step.",
	align: "Cross-axis alignment of the children.",
};

const flex: Record<string, PropText> = {
	...layout,
	justify: "Main-axis distribution of the children.",
};

const press: [string, string][] = [
	["Enter", "Activates the button."],
	["Space", "Activates the button."],
];

export const foundations: Record<string, Docs> = {
	avatar: {
		html: "avatar",
		parts: {
			Avatar: {
				name: "Name of the person or team. Used as the accessible name and for the initials.",
				src: "Image address. Initials show while it is missing or broken.",
				size: "Diameter.",
			},
		},
		variants: { sizes: "Sizes" },
	},
	badge: {
		html: "badge",
		parts: {
			Badge: { tone: "Status colour. Pair it with text that says the status." },
		},
	},
	button: {
		html: "button",
		pattern: apg("Button", "button"),
		keyboard: press,
		parts: {
			Button: {
				variant: "Visual weight. Use one primary button per view.",
				size: "Height and text size.",
				loading: "Shows a spinner, sets aria-busy and ignores presses.",
				disabled: "Stops the button from being pressed.",
			},
		},
		variants: { sizes: "Sizes", loading: "Loading" },
	},
	divider: {
		html: "divider",
		parts: {
			Divider: {
				orientation:
					"Direction of the rule. A vertical rule needs a row parent.",
			},
		},
		variants: { vertical: "Vertical" },
	},
	"icon-button": {
		html: "button",
		pattern: apg("Button", "button"),
		keyboard: press,
		parts: {
			IconButton: {
				"aria-label":
					"Name of the action. Required because the icon has no text.",
				variant: "Visual weight.",
				size: "Width and height.",
				loading: [
					"Shows a spinner, sets aria-busy and ignores presses.",
					"false",
				],
			},
		},
	},
	kbd: { html: "kbd", parts: { Kbd: {} } },
	layout: {
		html: "layout",
		parts: {
			Stack: flex,
			Inline: { ...flex, wrap: "Lets children move to a new line." },
			Grid: {
				...layout,
				columns:
					"Most columns in a row. A column never gets narrower than 12rem.",
			},
			Container: { size: "Maximum width of the content." },
		},
		variants: { grid: "Grid", responsive: "Available width" },
		usage:
			"There are no breakpoint props. The primitives answer to the room they get, not to the window, so they work the same in a sidebar and on a full page. Stack is always one column. Inline wraps unless wrap is false. Grid fits up to columns in a row and drops one before any gets narrower than 12rem. Set --grid-item in style or a class to change that width. Container keeps a 1rem gutter on both sides and stops growing at 40, 48, 64 or 80rem for sm, md, lg and xl.",
	},
	link: {
		html: "link",
		pattern: apg("Link", "link"),
		keyboard: [["Enter", "Follows the link."]],
		parts: { Link: {} },
		usage: "Pass a router link to render to keep client-side navigation.",
	},
	progress: {
		html: "progress",
		parts: {
			Progress: {
				"aria-label":
					"Name of the task. Required unless aria-labelledby is set.",
				"aria-labelledby":
					"Id of the element that names the task. Required unless aria-label is set.",
				value:
					"Completed amount. Omit it or pass null while the amount is unknown.",
				max: "Value that means done.",
				variant: "Bar or ring.",
			},
		},
		variants: { circular: "Circular" },
	},
	skeleton: {
		html: "skeleton",
		parts: { Skeleton: {} },
		usage:
			"Set width and height with style or className to match the content that is loading.",
	},
	spinner: { html: "spinner", parts: { Spinner: {} } },
	surface: {
		html: "card",
		parts: {
			Surface: {
				elevated: ["Raises the surface with a shadow.", "false"],
				padding:
					"Space inside the edge, as a Canvas spacing step. Without it, the active density decides.",
			},
		},
		variants: { elevated: "Elevated" },
		usage:
			"A surface fills the width it is given and adds no space around itself. Put it in a Stack or Grid to set the gaps. Reach for spacing or a Divider first, and avoid a surface inside another one.",
	},
	text: {
		html: "text",
		parts: {
			Text: {
				...type,
				numeric: ["Uses tabular figures so digits line up.", "false"],
			},
			Heading: {
				...type,
				level: "Heading element from h1 to h6. It does not change the size.",
			},
		},
	},
};
