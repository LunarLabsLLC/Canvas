import { listField, locks, submitted } from "./control";
import { apg, type Docs, type PropText } from "./entry";
import { openChange } from "./overlay";

const text: Record<string, PropText> = {
	value: "Controlled value.",
	defaultValue: "Starting value when uncontrolled.",
	onValueChange: "Called with the new text on every input.",
};

const toggle = (checked: string): Record<string, PropText> => ({
	children: "Visible label. It wraps the control, so a press on it toggles.",
	checked,
	defaultChecked: ["Starting state when uncontrolled.", "false"],
	onCheckedChange:
		"Called before the state changes. details.cancel() keeps the current state.",
	readOnly: ["Keeps the control focusable but stops changes.", "false"],
	required: "Blocks form submission until it is on.",
	value: ["Submitted with the form while it is on.", '"on"'],
});

const searchList: Record<string, PropText> = {
	...listField,
	...openChange,
	items:
		'Options as strings, { value, label, disabled } objects or { type: "group", label, items } groups. Or a function that receives the query and an AbortSignal and resolves to them.',
	filter:
		"Decides whether an option matches the typed text. Defaults to a match that ignores case and accents. Results of an items function are shown as they come.",
	getLabel: "Label for a value that is not in items yet.",
	loading: "Shows the loading text when you load items yourself.",
	emptyText: "Shown when nothing matches.",
	loadingText: ["Shown while options load.", '"Loading"'],
	errorText: ["Shown when loading fails.", '"Could not load the options"'],
};

const tags: Record<string, PropText> = {
	...submitted,
	name: "Form name. One hidden input is added for each value.",
	placeholder: "Shown while there are no values.",
	required: "Blocks form submission until there is a value.",
	value: "Controlled list of values.",
	defaultValue: ["Starting values when uncontrolled.", "[]"],
	onValueChange: "Called before a value is added or removed.",
	getRemoveLabel: "Accessible name of the button that removes a tag.",
	getRemovedMessage: "Text announced after a tag is removed.",
};

const tagKeys: [string, string][] = [
	["Backspace", "In the empty field, removes the last tag."],
	["ArrowLeft", "At the start of the field, moves to the tags."],
	["ArrowLeft, ArrowRight", "On a tag, moves between tags and the field."],
	["Delete, Backspace, Enter", "On a tag, removes it."],
];

export const forms: Record<string, Docs> = {
	checkbox: {
		html: "checkbox",
		pattern: apg("Checkbox", "checkbox"),
		keyboard: [["Space", "Toggles the checkbox."]],
		parts: {
			Checkbox: toggle('Controlled state, including "indeterminate".'),
		},
		variants: { states: "States" },
	},
	"color-picker": {
		html: "color",
		pattern: apg("Slider", "slider"),
		keyboard: [
			["ArrowLeft, ArrowRight", "On the area, changes the saturation."],
			["ArrowUp, ArrowDown", "On the area, changes the brightness."],
			["Shift+Arrow", "On the area and the sliders, takes a larger step."],
			["PageUp, PageDown", "Take a larger step."],
			["Home, End", "Move to the lowest or highest value."],
			["Enter", "In the code field, reads the typed colour."],
		],
		parts: {
			ColorPicker: {
				...submitted,
				...locks,
				value: "Controlled colour, in any of the three formats.",
				defaultValue: "Starting colour when uncontrolled.",
				onValueChange:
					"Called with the colour in the chosen format while it changes.",
				format:
					"Format of the value. The code field starts in it and can be switched to another.",
				alpha: "Shows the opacity slider and keeps opacity in the value.",
				swatches:
					"Colours offered below the sliders. Use { value, label } to name one.",
				labels: "Replaces the English names and messages.",
			},
		},
		variants: { swatches: "Swatches" },
		usage:
			"The eyedropper button appears only in browsers that support window.EyeDropper.",
	},
	combobox: {
		pattern: apg("Combobox", "combobox"),
		keyboard: [
			["Letters", "Filter the list and open it."],
			["ArrowDown, ArrowUp", "Open the list, then move through the options."],
			["Alt+ArrowDown", "Opens the list without moving."],
			["Enter", "Picks the highlighted option, or reads the typed text."],
			["Escape, Alt+ArrowUp", "Closes the list."],
		],
		parts: {
			Combobox: {
				...searchList,
				toggleLabel: [
					"Accessible name of the button that opens the list.",
					'"Show options"',
				],
				value: "Controlled value, or null when nothing is chosen.",
				defaultValue: ["Starting value when uncontrolled.", "null"],
				onValueChange:
					"Called before the value changes, once an option is picked or the text is read.",
				allowCustomValue: "Accepts typed text that matches no option.",
			},
		},
		variants: { async: "Loading options", custom: "Custom values" },
	},
	field: {
		html: "field",
		keyboard: [],
		parts: {
			Field: {
				name: "Form name handed to the control inside.",
				disabled: "Disables the label and the control.",
				invalid:
					"Forces the invalid state. Left unset, native validation decides it.",
			},
			FieldLabel: {},
			FieldDescription: {},
			FieldError: {
				match:
					"Shows the message only for this validity problem. true always shows it.",
			},
		},
		variants: { validation: "Validation" },
		usage:
			"Put one control inside each Field. The label, hint and error are connected to it for you.",
	},
	"file-upload": {
		html: "upload",
		keyboard: [
			["Enter or Space", "On the drop zone, opens the file dialog."],
			["Enter or Space", "On a remove button, removes that file."],
		],
		parts: {
			FileUpload: {
				...submitted,
				value: "Controlled list of files.",
				defaultValue: ["Starting files when uncontrolled.", "[]"],
				onValueChange: "Called before files are added or removed.",
				onReject:
					"Called with the refused files, each with the reason type, size or count.",
				getFileState:
					"Returns the upload progress from 0 to 100, or an error text, for a file.",
				accept:
					"Accepted extensions and types, as in the native attribute. Dropped files are checked too.",
				maxFiles:
					"Most files that are kept. With 1, a new file replaces the old one.",
				maxSize: "Largest accepted file, in bytes.",
				labels: "Replaces the English names and messages.",
				children: "Text of the drop zone. The default follows maxFiles.",
				disabled: "Disables the drop zone and hides the remove buttons.",
				required: "Blocks form submission until there is a file.",
				locale:
					"Language of sizes and percentages. Defaults to the page language.",
			},
		},
		variants: { progress: "Progress" },
		usage:
			"FileUpload holds the files but does not send them. Submit the form, or upload them yourself and report progress through getFileState.",
	},
	input: {
		html: "input",
		parts: { Input: text },
		variants: { types: "Types" },
	},
	"multi-select": {
		html: "tags",
		pattern: apg("Combobox", "combobox"),
		keyboard: [
			["Letters", "Filter the list and open it."],
			["ArrowDown, ArrowUp", "Open the list, then move through the options."],
			["Enter", "Adds or removes the highlighted option."],
			["Escape, Alt+ArrowUp", "Closes the list."],
			...tagKeys,
		],
		parts: { MultiSelect: { ...searchList, ...tags } },
	},
	"otp-input": {
		html: "otp",
		keyboard: [
			["0-9 or letters", "Fills the next slot, as allowed by pattern."],
			["Backspace", "Removes the previous character."],
			["ArrowLeft, ArrowRight", "Move the caret between slots."],
			["Ctrl+V or ⌘V", "Pastes a whole code."],
		],
		parts: {
			OTPInput: {
				length: "Number of characters.",
				value: "Controlled code.",
				defaultValue: "Starting code when uncontrolled.",
				onValueChange: "Called as characters are typed or pasted.",
				onValueCommit: "Called once every slot is filled.",
				pattern: "Characters that are accepted.",
			},
		},
		variants: { pattern: "Letters and digits" },
	},
	"password-input": {
		html: "affix",
		keyboard: [
			["Enter or Space", "On the toggle, shows or hides the password."],
		],
		parts: {
			PasswordInput: {
				...text,
				visible: "Controls whether the password is readable.",
				defaultVisible: "Whether it starts readable.",
				onVisibleChange:
					"Called when the toggle is pressed or the form is submitted, which hides it again.",
				toggleLabel: "Accessible name of the toggle button.",
			},
		},
	},
	"radio-group": {
		html: "radio",
		pattern: apg("Radio group", "radio"),
		keyboard: [
			["Tab", "Moves into the group, to the checked radio."],
			["ArrowDown, ArrowRight", "Checks the next radio."],
			["ArrowUp, ArrowLeft", "Checks the previous radio."],
			["Space", "Checks the focused radio."],
		],
		parts: {
			RadioGroup: {
				value: "Controlled selection.",
				defaultValue: "Starting selection when uncontrolled.",
				onValueChange: "Called before the selection changes.",
				name: "Form name. A unique one is generated when omitted.",
				form: "Id of the form to submit with, when it is outside one.",
				disabled: "Disables every radio.",
				readOnly: "Keeps focus and arrows working but stops changes.",
				required: "Blocks form submission until one is chosen.",
				orientation: "Lays the radios out in a column or a row.",
			},
			Radio: {
				value: "Value this radio stands for.",
				disabled: "Disables this radio.",
				children: "Visible label.",
			},
		},
		variants: { horizontal: "Horizontal" },
	},
	"search-input": {
		html: "affix",
		keyboard: [
			[
				"Enter or Space",
				"On the clear button, empties the field and focuses it.",
			],
		],
		parts: {
			SearchInput: {
				...text,
				clearLabel: "Accessible name of the clear button.",
			},
		},
	},
	select: {
		html: "select",
		pattern: apg("Combobox", "combobox"),
		keyboard: [
			["Enter, Space, ArrowDown", "Opens the list."],
			[
				"ArrowUp",
				"Opens the list. With nothing selected, starts at the last option.",
			],
			["ArrowUp, ArrowDown", "In the list, moves the highlight."],
			["Home, End", "In the list, moves to the first or last option."],
			[
				"Letters",
				"Moves to a matching option. A closed single select picks it.",
			],
			["Enter, Space, Alt+ArrowUp", "Picks the highlighted option."],
			["Escape", "Closes the list without changing the value."],
			["Tab", "Closes the list and moves on."],
		],
		parts: {
			Select: {
				items:
					'Options as strings, { value, label, disabled } objects or { type: "group", label, items } groups.',
				multiple: [
					"Lets several options be picked. value becomes an array.",
					"false",
				],
				value: "Controlled selection.",
				defaultValue: "Starting selection when uncontrolled.",
				onValueChange: "Called before the selection changes.",
				placeholder: "Shown while nothing is selected.",
				disabled: "Disables the trigger.",
				readOnly: "Keeps the trigger focusable but stops it opening.",
				required: "Blocks form submission until a value is chosen.",
				name: "Form name. One hidden input is added for each selected value.",
				form: "Id of the form to submit with, when it is outside one.",
				autoComplete: "Lets the browser autofill the value.",
				open: "Controls whether the list is open.",
				defaultOpen: ["Whether the list starts open.", "false"],
				onOpenChange: "Called before the list opens or closes.",
				dismissible: [
					"Whether Escape and an outside press close the list.",
					"true",
				],
				loop: "Wraps arrow movement from the last option to the first.",
			},
		},
		variants: { multiple: "Multiple", groups: "Groups" },
		usage: "Name the select with a Field label, aria-label or aria-labelledby.",
	},
	slider: {
		html: "slider",
		pattern: apg("Slider", "slider"),
		keyboard: [
			["ArrowRight, ArrowUp", "Adds one step."],
			["ArrowLeft, ArrowDown", "Removes one step."],
			["Shift+Arrow", "Moves by largeStep."],
			["PageUp, PageDown", "Moves by largeStep."],
			["Home, End", "Moves to the lowest or highest value the thumb can take."],
		],
		parts: {
			Slider: {
				value: "Controlled value. An array makes one thumb per entry.",
				defaultValue: ["Starting value when uncontrolled.", "Math.max(min, 0)"],
				onValueChange: "Called while the value changes.",
				onValueCommit: "Called when a drag or key press settles.",
				orientation:
					"Lays the track out in a row or a column. Vertical sliders fill upwards.",
				min: "Lowest value.",
				max: "Highest value.",
				step: "Distance between allowed values.",
				largeStep: "Distance for Shift+Arrow and Page keys.",
				minStepsBetweenThumbs: "Smallest gap between two thumbs, in steps.",
				disabled: "Disables every thumb.",
				readOnly: "Keeps thumbs focusable but stops changes.",
				name: "Form name. A range submits its values joined with a slash.",
				form: "Id of the form to submit with, when it is outside one.",
				format:
					"Formats the shown value and the value announced to screen readers.",
				locale: "Locale for number formatting. Defaults to the page language.",
				thumbLabels: "Accessible name of each thumb, in order.",
				showValue: "Shows the current value above the track.",
			},
		},
		variants: { range: "Range", vertical: "Vertical" },
	},
	switch: {
		html: "switch",
		pattern: apg("Switch", "switch"),
		keyboard: [["Space", "Toggles the switch."]],
		parts: { Switch: toggle("Controlled state.") },
		variants: { states: "States" },
	},
	"tags-input": {
		html: "tags",
		keyboard: [
			["Enter, comma or semicolon", "Adds the typed text as a tag."],
			["Ctrl+V or ⌘V", "Splits a pasted list into tags."],
			...tagKeys,
		],
		parts: {
			TagsInput: {
				...tags,
				getAddedMessage:
					"Returns the announcement for the list of tags added in one action.",
				validate:
					"Returns a message to refuse a tag. The refused text stays in the field.",
				separator: "Splits typed and pasted text into tags.",
			},
		},
		variants: { validation: "Validation" },
	},
	textarea: {
		html: "input",
		parts: {
			Textarea: {
				...text,
				autoResize:
					"Grows the height with the text, starting at rows. Set max-block-size to limit it.",
			},
		},
		variants: { "auto-resize": "Auto resize" },
	},
};
