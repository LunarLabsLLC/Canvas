import type { Resolution } from "../form/typed.js";
import { timeOf, today } from "./iso.js";
import { dateFormat } from "./names.js";
import { parseDate } from "./parse.js";

export type DateProblem = "format" | "min" | "max" | "unavailable";
export type DateMessage = (problem: DateProblem, date: string) => string;

export interface DateLimits {
	min?: string;
	max?: string;
	isDateDisabled?: (date: string) => boolean;
}

const messages: Record<DateProblem, (date: string) => string> = {
	format: (date) => `Enter a date like ${date}`,
	min: (date) => `Enter ${date} or later`,
	max: (date) => `Enter ${date} or earlier`,
	unavailable: (date) => `${date} is not available`,
};

export function dateText(
	locale: string,
	{ min, max, isDateDisabled }: DateLimits,
	getMessage: DateMessage = (problem, date) => messages[problem](date),
) {
	const format = dateFormat(locale, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	});
	const text = (date: string) => format.format(timeOf(date));
	const refuse = (problem: DateProblem, date: string) => ({
		problem: getMessage(problem, text(date)),
	});
	return {
		text,
		refuse,
		resolve(typed: string): Exclude<Resolution, undefined> {
			const date = parseDate(typed, locale);
			if (!date) return refuse("format", today());
			if (min && date < min) return refuse("min", min);
			if (max && date > max) return refuse("max", max);
			if (isDateDisabled?.(date)) return refuse("unavailable", date);
			return { value: date };
		},
		pattern() {
			const names = new Intl.DisplayNames(locale, { type: "dateTimeField" });
			const parts = format.formatToParts(0).map(({ type, value }) => {
				if (type === "literal") return value;
				const [letter = ""] = names.of(type) ?? "";
				return letter.toLocaleUpperCase(locale).repeat(type === "year" ? 4 : 2);
			});
			const known = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u;
			return parts.every((part, index) => index % 2 || known.test(part))
				? parts.join("")
				: undefined;
		},
	};
}
