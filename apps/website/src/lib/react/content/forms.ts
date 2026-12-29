import { apg, type Docs, type PropText } from "./entry";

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
	input: {
		html: "input",
		parts: { Input: text },
		variants: { types: "Types" },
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
		variants: { range: "Range" },
	},
	switch: {
		html: "switch",
		pattern: apg("Switch", "switch"),
		keyboard: [["Space", "Toggles the switch."]],
		parts: { Switch: toggle("Controlled state.") },
		variants: { states: "States" },
	},
	textarea: { html: "input", parts: { Textarea: text } },
};
