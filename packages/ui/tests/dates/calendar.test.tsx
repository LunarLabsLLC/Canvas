import { afterEach, expect, mock, setSystemTime, test } from "bun:test";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Calendar, type DateRange } from "../../src/dates/calendar";
import { Field, FieldLabel } from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

afterEach(() => {
	setSystemTime();
	document.documentElement.style.direction = "";
});

const grid = () => screen.getByRole("grid");
const day = (name: RegExp | string) => screen.getByRole("gridcell", { name });
const title = () => grid().getAttribute("aria-labelledby") ?? "";
const month = () => document.getElementById(title())?.textContent;
const focused = () => document.activeElement?.getAttribute("aria-label");
const chosen = () =>
	screen
		.queryAllByRole("gridcell", { selected: true })
		.map((cell) => cell.textContent);
const headers = () =>
	within(grid())
		.getAllByRole("columnheader")
		.map((cell) => cell.textContent);

test("today opens the calendar, and a press picks one date", async () => {
	setSystemTime(new Date(2026, 11, 29, 23, 30));
	const change = mock();
	render(
		<form>
			<Calendar
				name="due"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	expect(month()).toBe("December 2026");
	expect(day(/December 29/).getAttribute("aria-current")).toBe("date");
	expect(day(/December 29/).tabIndex).toBe(0);
	expect(chosen()).toEqual([]);
	expect(submitted(formOf(grid()))).toEqual({});
	await userEvent.click(day("Friday, December 4, 2026"));
	expect(change).toHaveBeenLastCalledWith("2026-12-04", "date-press");
	expect(chosen()).toEqual(["4"]);
	expect(day(/December 4/).tabIndex).toBe(0);
	expect(submitted(formOf(grid()))).toEqual({ due: "2026-12-04" });
	await expectAccessible();
});

test("the keyboard moves by day, week, month and year", async () => {
	const change = mock();
	render(
		<Calendar
			locale="en-US"
			defaultValue="2026-01-31"
			onValueChange={(value) => change(value)}
		/>,
	);
	await userEvent.tab();
	await userEvent.tab();
	await userEvent.tab();
	expect(focused()).toBe("Saturday, January 31, 2026");
	const steps = [
		["{ArrowRight}", "Sunday, February 1, 2026"],
		["{ArrowLeft}", "Saturday, January 31, 2026"],
		["{PageDown}", "Saturday, February 28, 2026"],
		["{Home}", "Sunday, February 22, 2026"],
		["{End}", "Saturday, February 28, 2026"],
		["{ArrowDown}", "Saturday, March 7, 2026"],
		["{ArrowUp}", "Saturday, February 28, 2026"],
		["{Shift>}{PageDown}{/Shift}", "Sunday, February 28, 2027"],
		["{Shift>}{PageUp}{/Shift}", "Saturday, February 28, 2026"],
		["{PageUp}", "Wednesday, January 28, 2026"],
	] as const;
	for (const [keys, landed] of steps) {
		await userEvent.keyboard(keys);
		expect(focused()).toBe(landed);
	}
	expect(change).not.toHaveBeenCalled();
	await userEvent.keyboard("{Enter}");
	expect(change).toHaveBeenLastCalledWith("2026-01-28");
	await userEvent.keyboard("{ArrowRight} ");
	expect(change).toHaveBeenLastCalledWith("2026-01-29");
	expect(focused()).toBe("Thursday, January 29, 2026");
});

test("the buttons turn the page and stop at the limits", async () => {
	render(
		<Calendar
			locale="en-US"
			min="2026-02-10"
			max="2026-03-20"
			defaultMonth="2026-03"
			isDateDisabled={(date) => date === "2026-03-04"}
		/>,
	);
	const back = screen.getByRole("button", { name: "Previous month" });
	const next = screen.getByRole("button", { name: "Next month" });
	expect(next.getAttribute("aria-disabled")).toBe("true");
	await userEvent.click(next);
	expect(month()).toBe("March 2026");
	await userEvent.click(day(/March 4/));
	await userEvent.click(day(/March 21/));
	expect(chosen()).toEqual([]);
	expect(day(/March 4/).getAttribute("aria-disabled")).toBe("true");
	await userEvent.click(back);
	expect(month()).toBe("February 2026");
	expect(document.activeElement).toBe(back);
	expect(back.getAttribute("aria-disabled")).toBe("true");
	expect(day(/February 9/).getAttribute("aria-disabled")).toBe("true");
	expect(day(/February 10/).tabIndex).toBe(0);
	await userEvent.click(day(/February 12/));
	await userEvent.keyboard("{PageUp}");
	expect(focused()).toBe("Tuesday, February 10, 2026");
	await userEvent.keyboard("{Shift>}{PageDown}{/Shift}");
	expect(focused()).toBe("Friday, March 20, 2026");
	await expectAccessible();
});

test("a range is reported once both ends are picked", async () => {
	const change = mock();
	render(
		<form>
			<Calendar
				mode="range"
				locale="en-US"
				name="stay"
				defaultMonth="2026-06"
				isDateDisabled={(date) => date === "2026-06-20"}
				onValueChange={(value) => change(value)}
			/>
		</form>,
	);
	expect(grid().getAttribute("aria-multiselectable")).toBe("true");
	await userEvent.click(day(/June 12/));
	expect(change).not.toHaveBeenCalled();
	await userEvent.hover(day(/June 10/));
	expect(chosen()).toEqual(["10", "11", "12"]);
	await userEvent.click(day(/June 9/));
	expect(change).toHaveBeenLastCalledWith({
		start: "2026-06-09",
		end: "2026-06-12",
	});
	expect(day(/June 9/).dataset.range).toBe("start");
	expect(day(/June 10/).dataset.range).toBe("between");
	expect(day(/June 12/).dataset.range).toBe("end");
	expect(submitted(formOf(grid()))).toEqual({ stay: "2026-06-09/2026-06-12" });
	await userEvent.keyboard("{Enter}{ArrowRight}{ArrowRight}");
	expect(chosen()).toEqual(["9", "10", "11"]);
	await userEvent.click(day(/June 18/));
	await userEvent.click(day(/June 18/));
	await userEvent.click(day(/June 23/));
	expect(change).toHaveBeenCalledTimes(2);
	expect(chosen()).toEqual(["23"]);
	await userEvent.click(day(/June 23/));
	expect(change).toHaveBeenLastCalledWith({
		start: "2026-06-23",
		end: "2026-06-23",
	});
	await expectAccessible();
});

test("several dates toggle on and off", async () => {
	const change = mock();
	render(
		<form>
			<Calendar
				mode="multiple"
				locale="en-US"
				name="day"
				defaultValue={["2026-06-12"]}
				onValueChange={(value) => change(value)}
			/>
		</form>,
	);
	await userEvent.click(day(/June 3,/));
	expect(change).toHaveBeenLastCalledWith(["2026-06-03", "2026-06-12"]);
	expect(submitted(formOf(grid()))).toEqual({
		day: ["2026-06-03", "2026-06-12"],
	});
	await userEvent.click(day(/June 12/));
	expect(change).toHaveBeenLastCalledWith(["2026-06-03"]);
	expect(day(/June 12/).tabIndex).toBe(0);
	await expectAccessible();
});

test("the locale sets the week start, the names and the digits", () => {
	const { rerender } = render(
		<Calendar locale="en-US" defaultValue="2026-06-12" />,
	);
	expect(headers()[0]).toBe("Sun");
	rerender(<Calendar locale="de-DE" defaultValue="2026-06-12" />);
	expect(month()).toBe("Juni 2026");
	expect(headers()).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
	expect(day("Freitag, 12. Juni 2026").textContent).toBe("12");
	rerender(<Calendar locale="ar-EG" defaultValue="2026-06-12" />);
	expect(headers()[0]).toBe("س");
	expect(chosen()).toEqual(["١٢"]);
	rerender(<Calendar locale="ja" weekStart={3} defaultValue="2026-06-12" />);
	expect(headers()[0]).toBe("水");
	expect(chosen()).toEqual(["12"]);
});

test("the arrows follow the reading direction", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Calendar locale="en-US" defaultValue="2026-06-12" />);
	day(/June 12/).focus();
	await userEvent.keyboard("{ArrowRight}");
	expect(focused()).toBe("Thursday, June 11, 2026");
	await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
	expect(focused()).toBe("Saturday, June 13, 2026");
});

const Controlled = () => {
	const [[start, end], setDates] = useState(["2026-06-12", "2026-06-14"]);
	return (
		<Calendar
			mode="range"
			locale="en-US"
			value={{ start, end } as DateRange}
			onValueChange={(range) => range && setDates([range.start, range.end])}
		/>
	);
};

test("a controlled range written inline keeps the month in view", async () => {
	render(<Controlled />);
	await userEvent.click(screen.getByRole("button", { name: "Next month" }));
	expect(month()).toBe("July 2026");
	await userEvent.click(day(/July 2,/));
	await userEvent.click(day(/July 3,/));
	expect(month()).toBe("July 2026");
	expect(chosen()).toEqual(["2", "3"]);
});

test("disabled and read-only calendars keep their value", async () => {
	const change = mock();
	const { rerender } = render(
		<Field disabled name="due">
			<FieldLabel>Due date</FieldLabel>
			<Calendar
				locale="en-US"
				defaultValue="2026-06-12"
				onValueChange={(value) => change(value)}
			/>
		</Field>,
	);
	expect(screen.getByRole("group", { name: "Due date" })).toBeDefined();
	await userEvent.click(day(/June 3,/));
	await userEvent.tab();
	expect(document.activeElement).toBe(document.body);
	await expectAccessible();
	rerender(
		<Field name="due">
			<FieldLabel>Due date</FieldLabel>
			<Calendar
				readOnly
				locale="en-US"
				defaultValue="2026-06-12"
				onValueChange={(value) => change(value)}
			/>
		</Field>,
	);
	await userEvent.click(day(/June 3,/));
	expect(focused()).toBe("Wednesday, June 3, 2026");
	expect(chosen()).toEqual(["12"]);
	expect(change).not.toHaveBeenCalled();
	await expectAccessible();
});

test("resetting the form restores the first value", async () => {
	render(
		<form>
			<Calendar name="due" locale="en-US" defaultValue="2026-06-12" />
		</form>,
	);
	await userEvent.click(screen.getByRole("button", { name: "Next month" }));
	await userEvent.click(day(/July 3,/));
	const form = formOf(grid());
	expect(submitted(form)).toEqual({ due: "2026-07-03" });
	act(() => form.reset());
	await screen.findByText("June 2026");
	expect(submitted(form)).toEqual({ due: "2026-06-12" });
});
