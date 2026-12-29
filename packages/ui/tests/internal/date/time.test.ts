import { expect, test } from "bun:test";
import { parseTime, timeText } from "../../../src/internal/date/time";

const read = (locale: string, cases: [string, string | undefined][]) =>
	expect(
		cases.map(([text]) => [text, parseTime(text, locale)]),
		locale,
	).toEqual(cases);

test("times are read with or without a separator or a day period", () => {
	read("en-US", [
		["9", "09:00"],
		["9:30", "09:30"],
		["930", "09:30"],
		["1430", "14:30"],
		["14.30", "14:30"],
		["2:30 pm", "14:30"],
		["2:30 P.M.", "14:30"],
		["230p", "14:30"],
		["12 am", "00:00"],
		["12:15 pm", "12:15"],
		["14:30 pm", "14:30"],
		["14:30 am", undefined],
		["24:00", undefined],
		["9:5", undefined],
		["9:60", undefined],
		["12/29", undefined],
		["noon", undefined],
		["at 9", undefined],
		["", undefined],
	]);
	read("fr", [
		["14h30", "14:30"],
		["14 h", "14:00"],
	]);
	read("de", [
		["14 Uhr", "14:00"],
		["14.30 Uhr", "14:30"],
	]);
	read("ko", [
		["오후 2:30", "14:30"],
		["오전 12:05", "00:05"],
	]);
	read("ar-EG", [["٢:٣٠ م", "14:30"]]);
	read("el", [["2:30 μ.μ.", "14:30"]]);
});

test("every locale can read back what it shows, in both clocks", () => {
	const locales = ["en-US", "en-GB", "de", "fr", "ja", "ko", "ar-EG", "fa"];
	for (const locale of [...locales, "hi", "el", "zh-Hant", "bg", "vi"])
		for (const hour12 of [undefined, true, false])
			for (const time of ["00:05", "09:30", "12:00", "12:45", "23:59"]) {
				const { text, resolve } = timeText(locale, hour12, {});
				expect(resolve(text(time)), `${locale} ${text(time)}`).toEqual({
					value: time,
				});
			}
});

test("the list follows the limits and the step", () => {
	const list = (limits: Parameters<typeof timeText>[2]) =>
		timeText("de", undefined, limits).times();
	expect(list({})).toHaveLength(48);
	expect(list({}).at(-1)).toBe("23:30");
	expect(list({ min: "08:10", max: "09:00", step: 20 })).toEqual([
		"08:10",
		"08:30",
		"08:50",
	]);
	expect(list({ min: "10:00", max: "09:00" })).toEqual([]);
});
