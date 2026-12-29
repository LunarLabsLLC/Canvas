import type { PropText } from "./entry";

export const submitted: Record<string, PropText> = {
	name: "Form name.",
	form: "Id of the form to submit with, when it is outside one.",
};

export const locks: Record<string, PropText> = {
	disabled: "Disables every control inside.",
	readOnly: "Keeps the controls focusable but stops changes.",
};

export const listField: Record<string, PropText> = {
	toggleLabel: "Accessible name of the button that opens the list.",
	onInputValueChange: "Called with the typed text on every input.",
};
