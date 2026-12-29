import { fold } from "../focus/typeahead.js";
import type { Resolution } from "../form/typed.js";
import { plainDigits } from "./parse.js";

export type TimeProblem = "format" | "min" | "max" | "step";
export type TimeMessage = (problem: TimeProblem, time: string) => string;

export interface TimeLimits {
	min?: string;
	max?: string;
	step?: number;
}

const lastMinute = 24 * 60 - 1;
const listStep = 30;
const example = "09:30";

const messages: Record<TimeProblem, (time: string) => string> = {
	format: (time) => `Enter a time like ${time}`,
	min: (time) => `Enter ${time} or later`,
	max: (time) => `Enter ${time} or earlier`,
	step: (time) => `The closest time is ${time}`,
};

const minutesOf = (time: string) =>
	Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const timeAt = (minutes: number) =>
	[Math.floor(minutes / 60), minutes % 60]
		.map((part) => `${part}`.padStart(2, "0"))
		.join(":");

const wordsIn = (text: string) => fold(text).match(/\p{L}+/gu) ?? [];

function periods(locale: string) {
	const hours = (options: Intl.DateTimeFormatOptions, hour: number) =>
		new Intl.DateTimeFormat(locale, {
			...options,
			hour: "numeric",
			timeZone: "UTC",
		}).formatToParts(Date.UTC(2000, 0, 1, hour));
	const half = (hour: number) =>
		wordsIn(
			hours({ hour12: true }, hour).find(({ type }) => type === "dayPeriod")
				?.value ?? "",
		).join("");
	const whole = hours({ hour12: false }, 9).map(({ value }) => value);
	return {
		early: ["am", "a", half(9)],
		late: ["pm", "p", half(21)],
		silent: ["h", ...wordsIn(whole.join(""))],
	};
}

export function parseTime(text: string, locale: string) {
	const plain = fold(plainDigits(text, locale));
	const [, first, second = "0"] =
		plain.match(/^[^\d]*(\d{1,2})[^\d/-]*(\d{2})?[^\d]*$/) ?? [];
	const { early, late, silent } = periods(locale);
	const period = wordsIn(plain)
		.filter((word) => !silent.includes(word))
		.join("");
	const minute = Number(second);
	let hour = Number(first ?? Number.NaN);
	if (late.includes(period)) hour = hour < 12 ? hour + 12 : hour;
	else if (early.includes(period)) {
		if (hour > 12) return;
		hour %= 12;
	} else if (period) return;
	return hour < 24 && minute < 60 ? timeAt(hour * 60 + minute) : undefined;
}

export function timeText(
	locale: string,
	hour12: boolean | undefined,
	{ min = "00:00", max = timeAt(lastMinute), step }: TimeLimits,
	getMessage: TimeMessage = (problem, time) => messages[problem](time),
) {
	const format = new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		hour12,
		timeZone: "UTC",
	});
	const text = (time: string) => format.format(minutesOf(time) * 60_000);
	const refuse = (problem: TimeProblem, time: string) => ({
		problem: getMessage(problem, text(time)),
	});
	const [from, to] = [minutesOf(min), minutesOf(max)];
	return {
		text,
		times() {
			const every = step ?? listStep;
			const count = Math.max(0, Math.floor((to - from) / every) + 1);
			return Array.from({ length: count }, (_, index) =>
				timeAt(from + index * every),
			);
		},
		resolve(typed: string): Exclude<Resolution, undefined> {
			const time = parseTime(typed, locale);
			if (!time) return refuse("format", example);
			if (time < min) return refuse("min", min);
			if (time > max) return refuse("max", max);
			const past = step ? (minutesOf(time) - from) % step : 0;
			if (!step || past === 0) return { value: time };
			const before = minutesOf(time) - past;
			const after = past * 2 >= step && before + step <= to;
			return refuse("step", timeAt(after ? before + step : before));
		},
	};
}
