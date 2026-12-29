import { afterEach, beforeEach, expect, setSystemTime, test } from "bun:test";
import { isoDate } from "../../../src/internal/date/iso";
import { parseDate } from "../../../src/internal/date/parse";
import { dateText } from "../../../src/internal/date/rules";

beforeEach(() => {
	setSystemTime(new Date(2026, 11, 29));
});
afterEach(() => {
	setSystemTime();
});

const read = (locale: string, cases: [string, string | undefined][]) =>
	expect(
		cases.map(([text]) => [text, parseDate(text, locale)]),
		locale,
	).toEqual(cases);

test("numbers follow the locale, and a leading year is always read first", () => {
	read("en-US", [
		["12/29/2026", "2026-12-29"],
		["1/2/27", "2027-01-02"],
		["1/2", "2026-01-02"],
		["1-2-2027", "2027-01-02"],
		["2026-12-29", "2026-12-29"],
		["2026/1/2", "2026-01-02"],
		["29/12/2026", undefined],
		["2/30/2026", undefined],
		["12/29/202", undefined],
		["12", undefined],
		["12/29/2026/1", undefined],
		["soon", undefined],
	]);
	read("de-DE", [
		["2.1.2027", "2027-01-02"],
		["02.01", "2026-01-02"],
		["2027-01-02", "2027-01-02"],
	]);
	read("ja", [
		["2026年12月29日", "2026-12-29"],
		["27/1/2", "2027-01-02"],
	]);
	read("ar-EG", [["٢٩/١٢/٢٠٢٦", "2026-12-29"]]);
});

test("month names are read in full, shortened and declined", () => {
	read("en-GB", [
		["29 Dec 2026", "2026-12-29"],
		["December 29, 2026", "2026-12-29"],
		["Tue, 29 decem 26", "2026-12-29"],
		["2026 Dec 29", "2026-12-29"],
		["may 5", "2026-05-05"],
		["Ju 5 2026", undefined],
		["Dec 2026", undefined],
	]);
	read("fr", [
		["5 déc. 2026", "2026-12-05"],
		["5 aout 2026", "2026-08-05"],
		["5 jui 2026", undefined],
	]);
	read("ru", [["5 января 2027 г.", "2027-01-05"]]);
	read("vi", [["5 tháng 12, 2026", "2026-12-05"]]);
});

test("two-digit years land near today", () => {
	read("en-US", [
		["1/2/46", "2046-01-02"],
		["1/2/47", "1947-01-02"],
		["1/2/99", "1999-01-02"],
		["1/2/0099", "0099-01-02"],
	]);
	expect(isoDate(2028, 2, 29)).toBe("2028-02-29");
	expect(isoDate(2027, 2, 29)).toBeUndefined();
});

test("every locale can read back what it shows", () => {
	const locales = ["en-US", "en-GB", "de", "ja", "ko", "ar-EG", "fa", "hi"];
	for (const locale of [...locales, "th", "zh-Hant", "lt", "hu", "bg"]) {
		const { text, resolve } = dateText(locale, {});
		expect(resolve(text("2031-02-09")), locale).toEqual({
			value: "2031-02-09",
		});
	}
});

test("the pattern uses the letters of the language", () => {
	const pattern = (locale: string) => dateText(locale, {}).pattern();
	expect(pattern("en-US")).toBe("MM/DD/YYYY");
	expect(pattern("en-GB")).toBe("DD/MM/YYYY");
	expect(pattern("de")).toBe("TT.MM.JJJJ");
	expect(pattern("fr")).toBe("JJ/MM/AAAA");
	expect(pattern("ja")).toBeUndefined();
});
