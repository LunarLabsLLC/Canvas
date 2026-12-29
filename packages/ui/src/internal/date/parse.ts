import { fold } from "../focus/typeahead.js";
import { isoDate, today } from "./iso.js";
import { dateFormat } from "./names.js";

type Part = "year" | "month" | "day";

const nextDecades = 20;
const bySize = (one: Part, other: Part) =>
	sizes.indexOf(one) - sizes.indexOf(other);
const sizes: Part[] = ["year", "month", "day"];

export function plainDigits(text: string, locale: string) {
	const digits = [
		...new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210),
	];
	return [...text]
		.map((letter) => {
			const index = digits.indexOf(letter);
			return index < 0 ? letter : 9 - index;
		})
		.join("");
}

export const partOrder = (locale: string) =>
	dateFormat(locale, { year: "numeric", month: "numeric", day: "numeric" })
		.formatToParts(0)
		.map(({ type }) => type as Part)
		.filter((type) => sizes.includes(type));

function monthIn(text: string, locale: string) {
	const words = text.match(/\p{L}+/gu);
	if (!words) return;
	const formats = (["long", "short"] as const).flatMap((month) => [
		dateFormat(locale, { month }),
		dateFormat(locale, { month, day: "numeric" }),
	]);
	const names = Array.from({ length: 12 }, (_, index) =>
		formats.map((format) => {
			const parts = format.formatToParts(Date.UTC(2000, index));
			return fold(parts.find(({ type }) => type === "month")?.value ?? "");
		}),
	);
	const only = (test: (name: string) => boolean) => {
		const found = [...names.keys()].filter((index) => names[index]?.some(test));
		return found.length === 1 ? (found[0] ?? 0) + 1 : undefined;
	};
	return words
		.map(
			(word) =>
				only((name) => name === word) ??
				(word.length > 2 ? only((name) => name.startsWith(word)) : undefined),
		)
		.filter((month) => month !== undefined)
		.at(-1);
}

function fullYear(text: string) {
	const year = Number(text);
	if (text.length === 3 || text.length > 4) return Number.NaN;
	if (text.length === 4) return year;
	const now = Number(today().slice(0, 4));
	const near = now - (now % 100) + year;
	return near > now + nextDecades ? near - 100 : near;
}

export function parseDate(text: string, locale: string) {
	const plain = fold(plainDigits(text, locale));
	const month = monthIn(plain, locale);
	const numbers = plain.match(/\d+/g) ?? [];
	const long = numbers.findIndex((digits) => digits.length > 2);
	const order = partOrder(locale).filter(
		(part) => part !== "month" || month === undefined,
	);
	const slots: Part[] = (long === 0 ? [...order].sort(bySize) : order).filter(
		(part) => part !== "year",
	);
	if (numbers.length > slots.length)
		slots.splice(long < 0 ? order.indexOf("year") : long, 0, "year");
	if (slots.length !== numbers.length) return;
	const read = (part: Part) => numbers[slots.indexOf(part)];
	return isoDate(
		fullYear(read("year") ?? today().slice(0, 4)),
		month ?? Number(read("month")),
		Number(read("day")),
	);
}
