import {
	afterEach,
	beforeEach,
	expect,
	mock,
	setSystemTime,
	test,
} from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatePicker } from "../../src/dates/date-picker";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";
import { gone } from "../support/gone";

beforeEach(() => {
	setSystemTime(new Date(2026, 11, 29));
});
afterEach(() => {
	setSystemTime();
});

const input = () => screen.getByRole<HTMLInputElement>("textbox");
const button = () => screen.getByRole("button", { name: "Choose a date" });
const day = (name: RegExp) => screen.getByRole("gridcell", { name });
const focused = () => document.activeElement?.getAttribute("aria-label");

test("a typed date is read, formatted and submitted as ISO", async () => {
	const change = mock();
	const submit = mock((event: { preventDefault(): void }) =>
		event.preventDefault(),
	);
	render(
		<form onSubmit={submit}>
			<DatePicker
				aria-label="Due"
				name="due"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	expect(input().placeholder).toBe("MM/DD/YYYY");
	await userEvent.type(input(), "3 jan");
	expect(change).not.toHaveBeenCalled();
	await userEvent.tab();
	expect(input().value).toBe("01/03/2026");
	expect(change).toHaveBeenLastCalledWith("2026-01-03", "input-commit");
	await userEvent.clear(input());
	await userEvent.type(input(), "1/4/27{Enter}");
	expect(submit).toHaveBeenCalledTimes(1);
	expect(submitted(formOf(input()))).toEqual({ due: "2027-01-04" });
	await userEvent.clear(input());
	await userEvent.tab();
	expect(change).toHaveBeenLastCalledWith(null, "input-commit");
	expect(submitted(formOf(input()))).toEqual({});
	await expectAccessible();
});

test("the calendar opens on the chosen day and hands focus back", async () => {
	const change = mock();
	const toggle = mock();
	render(
		<DatePicker
			aria-label="Due"
			defaultValue="2026-06-12"
			onValueChange={(value, { reason }) => change(value, reason)}
			onOpenChange={(open, { reason }) => toggle(open, reason)}
		/>,
	);
	await userEvent.click(button());
	expect(screen.getByRole("dialog", { name: "Choose a date" })).toBeDefined();
	expect(focused()).toBe("Friday, June 12, 2026");
	await expectAccessible();
	await userEvent.keyboard("{ArrowRight}{Enter}");
	expect(change).toHaveBeenLastCalledWith("2026-06-13", "date-press");
	expect(toggle).toHaveBeenLastCalledWith(false, "date-press");
	await gone("dialog");
	expect(document.activeElement).toBe(button());
	expect(input().value).toBe("06/13/2026");

	await userEvent.click(button());
	await userEvent.keyboard("{Enter}");
	await gone("dialog");
	expect(change).toHaveBeenCalledTimes(1);

	await userEvent.click(button());
	await userEvent.keyboard("{Escape}");
	expect(toggle).toHaveBeenLastCalledWith(false, "escape-key");
	await gone("dialog");
	expect(document.activeElement).toBe(button());
});

test("Alt and Down keeps the typed date and opens on it", async () => {
	render(<DatePicker aria-label="Due" />);
	await userEvent.type(input(), "2/3/2027{Alt>}{ArrowDown}{/Alt}");
	expect(focused()).toBe("Wednesday, February 3, 2027");
	expect(input().value).toBe("02/03/2027");
});

test("a date that cannot be used stays with its reason", async () => {
	render(
		<form>
			<Field name="due">
				<FieldLabel>Due</FieldLabel>
				<DatePicker
					min="2026-12-03"
					max="2027-01-31"
					isDateDisabled={(date) => date === "2026-12-25"}
				/>
				<FieldDescription>Weekdays only.</FieldDescription>
				<FieldError />
			</Field>
		</form>,
	);
	const error = () => document.querySelector(".cv-field-error")?.textContent;
	const enter = async (text: string) => {
		await userEvent.clear(input());
		await userEvent.type(input(), text);
		await userEvent.tab();
	};
	for (const [text, message] of [
		["tomorrow", "Enter a date like 12/29/2026"],
		["12/2/2026", "Enter 12/03/2026 or later"],
		["2/1/2027", "Enter 01/31/2027 or earlier"],
		["12/25/2026", "12/25/2026 is not available"],
	] as const) {
		await enter(text);
		expect(error()).toBe(message);
		expect(input().value).toBe(text);
		expect(input().getAttribute("aria-invalid")).toBe("true");
		expect(submitted(formOf(input()))).toEqual({});
	}
	await expectAccessible();
	await userEvent.click(button());
	await userEvent.click(day(/December 30/));
	await gone("dialog");
	expect(error()).toBeUndefined();
	expect(input().validity.valid).toBe(true);
	expect(submitted(formOf(input()))).toEqual({ due: "2026-12-30" });
	await enter("never");
	act(() => formOf(input()).reset());
	expect(input().value).toBe("");
	expect(error()).toBeUndefined();
});

test("messages can be replaced, and a refusal can be controlled", async () => {
	const { rerender } = render(
		<DatePicker
			aria-label="Fällig"
			locale="de-DE"
			min="2026-12-03"
			getErrorMessage={(problem, date) => `${problem} ${date}`}
		/>,
	);
	await userEvent.type(input(), "2.12.2026");
	await userEvent.tab();
	expect(input().validationMessage).toBe("min 03.12.2026");
	rerender(
		<DatePicker aria-label="Fällig" locale="de-DE" value="2026-12-05" />,
	);
	expect(input().value).toBe("05.12.2026");
	expect(input().validationMessage).toBe("");
	await userEvent.clear(input());
	await userEvent.type(input(), "nie");
	await userEvent.tab();
	expect(input().value).toBe("05.12.2026");
	expect(input().validity.valid).toBe(true);
});

test("disabled and read-only pickers keep their calendar closed", async () => {
	const { rerender } = render(
		<form>
			<DatePicker disabled aria-label="Due" name="due" value="2026-12-05" />
		</form>,
	);
	expect(button().hasAttribute("disabled")).toBe(true);
	expect(submitted(formOf(input()))).toEqual({});
	rerender(
		<form>
			<DatePicker readOnly aria-label="Due" name="due" value="2026-12-05" />
		</form>,
	);
	await userEvent.click(input());
	await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
	expect(screen.queryByRole("dialog")).toBeNull();
	expect(submitted(formOf(input()))).toEqual({ due: "2026-12-05" });
	await expectAccessible();
});
