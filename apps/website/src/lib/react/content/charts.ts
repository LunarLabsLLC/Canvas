import type { Docs, PropText } from "./entry";

const frame: Record<string, PropText> = {
	title: "Visible title that also names the chart and its table.",
	tableShown: "Controlled state of the table view.",
	defaultTableShown: "Whether the table shows first when uncontrolled.",
	onTableShownChange: "Called before the chart and the table swap.",
};

const plot: Record<string, PropText> = {
	...frame,
	description:
		"Text for screen readers. Leave it out to generate one from the lowest, highest and latest values.",
	categories: "Label for each position along the horizontal axis.",
	series:
		"One to three series, each with an id, a label and one value per category. null is a gap. Set color to 1, 2 or 3 to keep a colour when the set of series changes.",
	format:
		"Intl.NumberFormat options, or a function that turns a number into text.",
	min: "Extends the axis down to at least this value.",
	max: "Extends the axis up to at least this value.",
	limit: "Dashed line at a value, with a label for the legend.",
	height: ["Height of the plot in pixels.", "160"],
	locale: "Locale for numbers. It follows the page language by default.",
	empty: "Shown when there are no values.",
	labels:
		"Text for the table button, the category column and missing values, and a function that writes the description.",
};

const keyboard: [string, string][] = [
	["Tab", "Moves to the table button, then into the chart."],
	["ArrowLeft, ArrowRight", "Moves to the next point and shows its values."],
	["Home, End", "Moves to the first or last point."],
	["Escape", "Hides the values."],
	["Enter, Space", "On the table button, swaps the chart and the table."],
];

export const charts: Record<string, Docs> = {
	"trend-chart": {
		html: "chart",
		keyboard,
		parts: {
			TrendChart: {
				...plot,
				area: "Fills below each line and starts the axis at zero.",
			},
		},
		variants: { area: "Area", series: "Several series" },
		usage:
			"The axis fits the values, so set min to 0 when the size matters more than the change. The latest value is written at the end of each line unless two labels would collide. Use a bar chart for separate amounts and a sparkline inside a table or a sentence.",
	},
	"bar-chart": {
		keyboard,
		parts: { BarChart: plot },
		variants: { change: "Above and below zero" },
		usage:
			"Bars always start at zero. Keep the categories in their natural order, or sort them by value when they have none.",
	},
	sparkline: {
		html: "sparkline",
		parts: {
			Sparkline: {
				label: "What the line measures. It starts the accessible name.",
				values: "Values from oldest to newest. null is a gap.",
				format:
					"Intl.NumberFormat options, or a function that turns a number into text.",
				locale: "Locale for numbers. It follows the page language by default.",
				labels:
					"Text for a line without values, and a function that writes the accessible name.",
			},
		},
		usage:
			"Each line has its own scale, so compare shapes and not heights. Write the latest value beside it. The width is 6rem until you set inlineSize in style.",
	},
	"status-strip": {
		html: "status-strip",
		keyboard,
		parts: {
			StatusStrip: {
				...frame,
				description:
					"Text for screen readers. Leave it out to generate one from the number of periods in each state.",
				items:
					"Periods from oldest to newest, each with an id, a label and a status. detail is optional and shows with the values.",
				empty: "Shown when there are no items.",
				labels:
					"Text for the table, its columns and each status, and a function that writes the description.",
			},
		},
		usage:
			"Give every period the same length. Use unknown for periods without data rather than leaving them out. The legend lists only the states that appear.",
	},
};
