import { usePageLocale } from "../form/locale.js";
import { isReading, type Reading } from "./scale.js";

export type ChartFormat =
	Intl.NumberFormatOptions | ((value: number) => string);

export function useChartFormat(format: ChartFormat = {}, locale?: string) {
	const pageLocale = usePageLocale();
	const formatter = (extra?: Intl.NumberFormatOptions) =>
		typeof format === "function"
			? format
			: new Intl.NumberFormat(locale ?? pageLocale, { ...format, ...extra })
					.format;
	return {
		value: formatter(),
		tick: (ticks: readonly number[]) =>
			ticks.some((tick) => Math.abs(tick) >= 10_000)
				? formatter({ notation: "compact" })
				: formatter(),
	};
}

export interface Extreme {
	value: string;
	category?: string;
}

export interface SeriesFacts {
	label: string;
	lowest: Extreme;
	highest: Extreme;
	latest?: Extreme;
}

const at = ({ value, category }: Extreme) =>
	category ? `${value} (${category})` : value;

export const summarize = ({ label, lowest, highest, latest }: SeriesFacts) =>
	`${label}: ${[
		`lowest ${at(lowest)}`,
		`highest ${at(highest)}`,
		latest && `latest ${at(latest)}`,
	]
		.filter(Boolean)
		.join(", ")}.`;

export function factsOf(
	label: string,
	values: readonly Reading[],
	format: (value: number) => string,
	categories?: readonly string[],
): SeriesFacts | undefined {
	const known = [...values.entries()].filter(
		(entry): entry is [number, number] => isReading(entry[1]),
	);
	const [first] = known;
	const last = known.at(-1);
	if (!first || !last) return;
	const extreme = ([index, value]: [number, number]) => ({
		value: format(value),
		category: categories?.[index],
	});
	return {
		label,
		lowest: extreme(known.reduce((one, two) => (two[1] < one[1] ? two : one))),
		highest: extreme(known.reduce((one, two) => (two[1] > one[1] ? two : one))),
		latest: extreme(last),
	};
}
