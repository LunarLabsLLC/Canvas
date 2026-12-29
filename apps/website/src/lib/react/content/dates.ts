import { listField, locks, submitted } from "./control";
import { apg, type Docs, type PropText } from "./entry";
import { openChange } from "./overlay";

const rules: Record<string, PropText> = {
	min: "First date that can be picked, as YYYY-MM-DD.",
	max: "Last date that can be picked, as YYYY-MM-DD.",
	isDateDisabled:
		"Return true for a date that cannot be picked. A range cannot span one.",
	locale:
		"Language of the names, digits and date order. Defaults to the page language.",
	weekStart:
		"First day of the week, from 0 for Sunday to 6 for Saturday. Defaults to the locale.",
	previousLabel: "Accessible name of the previous month button.",
	nextLabel: "Accessible name of the next month button.",
};

const picker: Record<string, PropText> = {
	...rules,
	...openChange,
	onValueChange:
		"Called before the value changes, once a typed date is read or a day is pressed.",
	calendarLabel: "Accessible name of the calendar button and its dialog.",
	getErrorMessage:
		"Replaces the message for a refused date. problem is format, min, max or unavailable.",
};

const days: [string, string][] = [
	["ArrowLeft, ArrowRight", "On a day, moves by one day."],
	["ArrowUp, ArrowDown", "On a day, moves by one week."],
	["Home, End", "On a day, moves to the start or end of the week."],
	["PageUp, PageDown", "On a day, moves by one month."],
	["Shift+PageUp, Shift+PageDown", "On a day, moves by one year."],
];

const pickerKeys: [string, string][] = [
	["Enter", "In a field, reads the typed date."],
	["Alt+ArrowDown", "In a field, opens the calendar."],
	["Escape", "Closes the calendar and returns focus to its button."],
	...days,
	["Enter or Space", "On a day, picks it."],
];

const pattern = apg(
	"Date Picker Dialog",
	"dialog-modal/examples/datepicker-dialog",
);

export const dates: Record<string, Docs> = {
	calendar: {
		html: "calendar",
		pattern: apg("Grid", "grid"),
		keyboard: [
			...days,
			[
				"Enter or Space",
				"On a day, picks it. A range takes a first and a second press.",
			],
		],
		parts: {
			Calendar: {
				...rules,
				...submitted,
				...locks,
				name: "Form name. A range submits its dates joined with a slash, and several dates submit one value each.",
				mode: [
					"Picks one date, a start and an end, or any number of dates.",
					'"single"',
				],
				value:
					"Controlled value: a YYYY-MM-DD string, a { start, end } object or an array of strings.",
				defaultValue: [
					"Starting value when uncontrolled.",
					"null, or [] for multiple",
				],
				onValueChange: "Called before the value changes.",
				defaultMonth:
					"Month shown while nothing is picked, as YYYY-MM. Defaults to the current month.",
			},
		},
		variants: { range: "Range", limits: "Limits", multiple: "Multiple" },
		usage:
			"Dates are plain YYYY-MM-DD strings without a time zone, so a day never shifts between server and browser.",
	},
	"date-picker": {
		pattern,
		keyboard: pickerKeys,
		parts: {
			DatePicker: {
				...picker,
				...submitted,
				name: "Form name. The date is submitted as YYYY-MM-DD.",
				value: "Controlled date as YYYY-MM-DD, or null.",
				defaultValue: "Starting date when uncontrolled.",
			},
		},
		variants: { limits: "Limits" },
		usage:
			"The placeholder shows the order the locale expects. A typed ISO date is always read.",
	},
	"date-range-picker": {
		pattern,
		keyboard: pickerKeys,
		parts: {
			DateRangePicker: {
				...picker,
				...submitted,
				...locks,
				name: "Form name. The range is submitted as start/end.",
				value: "Controlled { start, end } object, or null.",
				defaultValue: "Starting range when uncontrolled.",
				startLabel: "Accessible name of the first field.",
				endLabel: "Accessible name of the second field.",
				required: "Blocks form submission until both dates are set.",
			},
		},
	},
	"time-picker": {
		pattern: apg("Combobox", "combobox"),
		keyboard: [
			["ArrowDown, ArrowUp", "Opens the list, then moves through the times."],
			["Alt+ArrowDown", "Opens the list without moving."],
			["Enter", "Picks the highlighted time, or reads the typed one."],
			["Escape, Alt+ArrowUp", "Closes the list."],
		],
		parts: {
			TimePicker: {
				...listField,
				...openChange,
				value: "Controlled time as HH:MM in the 24 hour clock, or null.",
				defaultValue: ["Starting time when uncontrolled.", "null"],
				onValueChange:
					"Called before the value changes, once a typed time is read or one is picked.",
				min: "Earliest time that is accepted, as HH:MM.",
				max: "Latest time that is accepted, as HH:MM.",
				step: "Minutes between accepted times. Without it the list steps by 30 and any minute can be typed.",
				locale:
					"Language and clock of the times. Defaults to the page language.",
				hour12: "Forces the 12 or 24 hour clock. Defaults to the locale.",
				getErrorMessage:
					"Replaces the message for a refused time. problem is format, min, max or step.",
			},
		},
		variants: { step: "Limits and step" },
	},
};
