import { expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateRangePicker } from "../../src/dates/date-range-picker";
import { Field, FieldError, FieldLabel } from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";
import { gone } from "../support/gone";

const start = () =>
	screen.getByRole<HTMLInputElement>("textbox", { name: "Start date" });
const end = () =>
	screen.getByRole<HTMLInputElement>("textbox", { name: "End date" });
const button = () => screen.getByRole("button", { name: "Choose dates" });
const focused = () => document.activeElement?.getAttribute("aria-label");
const shown = () => [start().value, end().value];
const error = () => document.querySelector(".cv-field-error")?.textContent;

test("both ends are typed, and the range is reported when complete", async () => {
	const change = mock();
	render(
		<form>
			<DateRangePicker
				aria-label="Stay"
				locale="en-US"
				name="stay"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	await userEvent.type(start(), "6/12/2026");
	await userEvent.tab();
	expect(document.activeElement).toBe(end());
	expect(shown()).toEqual(["06/12/2026", ""]);
	expect(change).not.toHaveBeenCalled();
	expect(submitted(formOf(start()))).toEqual({});
	await userEvent.type(end(), "6/15/2026");
	await userEvent.tab();
	const stay = { start: "2026-06-12", end: "2026-06-15" };
	expect(change).toHaveBeenLastCalledWith(stay, "input-commit");
	expect(submitted(formOf(start()))).toEqual({ stay: "2026-06-12/2026-06-15" });
	await expectAccessible();

	await userEvent.clear(start());
	await userEvent.type(start(), "6/20/2026");
	await userEvent.tab();
	expect(change).toHaveBeenLastCalledWith(null, "input-commit");
	expect(shown()).toEqual(["06/20/2026", ""]);
	await userEvent.clear(start());
	await userEvent.tab();
	expect(shown()).toEqual(["", ""]);
	act(() => formOf(start()).reset());
	expect(shown()).toEqual(["", ""]);
});

test("the calendar picks both ends, then closes", async () => {
	const change = mock();
	render(
		<DateRangePicker
			aria-label="Stay"
			locale="en-US"
			onValueChange={(value, { reason }) => change(value, reason)}
		/>,
	);
	await userEvent.type(start(), "3/9/2026{Alt>}{ArrowDown}{/Alt}");
	expect(focused()).toBe("Sunday, March 1, 2026");
	await userEvent.keyboard("{ArrowDown}{Enter}");
	expect(screen.getByRole("dialog", { name: "Choose dates" })).toBeDefined();
	await userEvent.keyboard("{ArrowRight}{ArrowRight}{Enter}");
	await gone("dialog");
	expect(change).toHaveBeenLastCalledWith(
		{ start: "2026-03-08", end: "2026-03-10" },
		"date-press",
	);
	expect(shown()).toEqual(["03/08/2026", "03/10/2026"]);
	expect(document.activeElement).toBe(button());
	await userEvent.click(button());
	expect(focused()).toBe("Sunday, March 8, 2026");
	await expectAccessible();
});

test("an end before the start and a blocked day inside are refused", async () => {
	render(
		<Field name="stay">
			<FieldLabel>Stay</FieldLabel>
			<DateRangePicker
				locale="en-US"
				defaultValue={{ start: "2026-06-12", end: "2026-06-15" }}
				isDateDisabled={(date) => date === "2026-06-18"}
			/>
			<FieldError />
		</Field>,
	);
	expect(screen.getByRole("group", { name: "Stay" })).toBeDefined();
	await userEvent.clear(end());
	await userEvent.type(end(), "6/11/2026");
	await userEvent.tab();
	expect(error()).toBe("Enter 06/12/2026 or later");
	expect(end().getAttribute("aria-invalid")).toBe("true");
	expect(start().getAttribute("aria-invalid")).toBe("true");
	await expectAccessible();
	await userEvent.clear(end());
	await userEvent.type(end(), "6/20/2026");
	await userEvent.tab();
	expect(error()).toBe("06/18/2026 is not available");
	expect(shown()).toEqual(["06/12/2026", "6/20/2026"]);
	await userEvent.clear(start());
	await userEvent.type(start(), "6/19/2026");
	await userEvent.tab();
	expect(shown()).toEqual(["06/19/2026", "6/20/2026"]);
	await userEvent.tab();
	expect(shown()).toEqual(["06/19/2026", "06/20/2026"]);
	expect(error()).toBeUndefined();
});

test("a value cleared from outside leaves nothing behind", async () => {
	const range = { start: "2026-06-12", end: "2026-06-15" };
	const { rerender } = render(
		<DateRangePicker aria-label="Stay" locale="en-US" value={null} />,
	);
	await userEvent.type(start(), "6/1/2026");
	await userEvent.tab();
	expect(shown()).toEqual(["06/01/2026", ""]);
	rerender(<DateRangePicker aria-label="Stay" locale="en-US" value={range} />);
	expect(shown()).toEqual(["06/12/2026", "06/15/2026"]);
	rerender(<DateRangePicker aria-label="Stay" locale="en-US" value={null} />);
	expect(shown()).toEqual(["", ""]);
	rerender(<DateRangePicker disabled aria-label="Stay" value={range} />);
	expect(start().disabled && end().disabled).toBe(true);
	expect(button().hasAttribute("disabled")).toBe(true);
	await expectAccessible();
});
