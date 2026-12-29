import { timeOf } from "./iso.js";

interface WeekLocale extends Intl.Locale {
	weekInfo?: { firstDay: number };
	getWeekInfo?(): { firstDay: number };
}

export function weekStartOf(tag: string) {
	const locale: WeekLocale = new Intl.Locale(tag);
	return (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1;
}

export const dateFormat = (
	locale: string,
	options: Intl.DateTimeFormatOptions,
) =>
	new Intl.DateTimeFormat(locale, {
		...options,
		calendar: "gregory",
		timeZone: "UTC",
	});

export function dateNames(locale: string) {
	const named = (options: Intl.DateTimeFormatOptions) => {
		const format = dateFormat(locale, options);
		return (date: string) => format.format(timeOf(date));
	};
	const digits = new Intl.NumberFormat(locale);
	return {
		day: (date: string) => digits.format(Number(date.slice(8))),
		full: named({ dateStyle: "full" }),
		month: named({ month: "long", year: "numeric" }),
		weekday: named({ weekday: "long" }),
		shortWeekday: named({ weekday: "short" }),
		narrowWeekday: named({ weekday: "narrow" }),
	};
}
