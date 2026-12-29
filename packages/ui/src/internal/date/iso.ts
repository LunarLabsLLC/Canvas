const dayLength = 86_400_000;
const stamp = (year: number, month: number, day: number) =>
	new Date(0).setUTCFullYear(year, month, day);
const first = stamp(1, 0, 1);
const last = stamp(9999, 11, 31);

const isoAt = (time: number) =>
	new Date(Math.min(Math.max(time, first), last)).toISOString().slice(0, 10);

const partsOf = (date: string) =>
	date.split("-").map(Number) as [number, number, number];

export interface DateRange {
	start: string;
	end: string;
}

export const earliest = isoAt(first);
export const latest = isoAt(last);

export function timeOf(date: string) {
	const [year, month, day] = partsOf(date);
	return stamp(year, month - 1, day);
}

export function isoDate(year: number, month: number, day: number) {
	const time = stamp(year, month - 1, day);
	const date = isoAt(Number.isNaN(time) ? 0 : time);
	return partsOf(date).join() === [year, month, day].join() ? date : undefined;
}

export function today() {
	const now = new Date();
	return isoAt(stamp(now.getFullYear(), now.getMonth(), now.getDate()));
}

export const weekdayOf = (date: string) => new Date(timeOf(date)).getUTCDay();

export const addDays = (date: string, days: number) =>
	isoAt(timeOf(date) + days * dayLength);

export function addMonths(date: string, months: number) {
	const [year, month, day] = partsOf(date);
	const length = new Date(stamp(year, month + months, 0)).getUTCDate();
	return isoAt(stamp(year, month - 1 + months, Math.min(day, length)));
}

export const clampDate = (date: string, min: string, max: string) => {
	if (date < min) return min;
	return date > max ? max : date;
};

export const sortDates = (one: string, other: string): DateRange =>
	one <= other ? { start: one, end: other } : { start: other, end: one };

const daysBetween = (start: string, end: string) =>
	Array.from(
		{ length: Math.round((timeOf(end) - timeOf(start)) / dayLength) + 1 },
		(_, index) => addDays(start, index),
	);

export const holds = (
	{ start, end }: DateRange,
	test: (date: string) => boolean,
) => daysBetween(start, end).some(test);

export function weeksOf(month: string, weekStart: number) {
	const start = `${month}-01`;
	const lead = (weekdayOf(start) - weekStart + 7) % 7;
	const length = new Date(timeOf(addMonths(start, 1)) - dayLength).getUTCDate();
	const cells = [
		...Array<undefined>(lead).fill(undefined),
		...daysBetween(start, addDays(start, length - 1)),
	];
	return Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) =>
		Array.from({ length: 7 }, (_, day) => cells[week * 7 + day]),
	);
}
