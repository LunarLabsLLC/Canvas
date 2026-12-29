import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimePicker } from "../../src/dates/time-picker";
import { Field, FieldError, FieldLabel } from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const input = () => screen.getByRole<HTMLInputElement>("combobox");
const options = () =>
	screen.getAllByRole("option").map((option) => option.textContent);
const error = () => document.querySelector(".cv-field-error")?.textContent;

test("a time is typed or picked, shown by locale and submitted in 24 hours", async () => {
	const change = mock();
	render(
		<form>
			<TimePicker
				aria-label="Start"
				name="start"
				locale="en-US"
				defaultValue="14:30"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	expect(input().value).toBe("2:30 PM");
	expect(submitted(formOf(input()))).toEqual({ start: "14:30" });
	await userEvent.clear(input());
	await userEvent.type(input(), "915p{Enter}");
	expect(input().value).toBe("9:15 PM");
	expect(change).toHaveBeenLastCalledWith("21:15", "input-commit");
	await userEvent.clear(input());
	await userEvent.type(input(), "4:3");
	expect(options()).toEqual(["4:30 AM", "4:30 PM"]);
	await expectAccessible();
	await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
	expect(change).toHaveBeenLastCalledWith("16:30", "item-press");
	expect(submitted(formOf(input()))).toEqual({ start: "16:30" });
});

test("the clock follows the locale unless it is set", () => {
	const { rerender } = render(
		<TimePicker aria-label="Start" locale="de-DE" value="14:30" />,
	);
	expect(input().value).toBe("14:30");
	rerender(
		<TimePicker
			aria-label="Start"
			locale="en-US"
			hour12={false}
			value="14:30"
		/>,
	);
	expect(input().value).toBe("14:30");
	rerender(
		<TimePicker hour12 aria-label="Start" locale="en-GB" value="14:30" />,
	);
	expect(input().value).toBe("2:30 pm");
});

test("times outside the limits or the step stay with their reason", async () => {
	render(
		<Field>
			<FieldLabel>Start</FieldLabel>
			<TimePicker locale="en-US" min="08:00" max="18:00" step={15} />
			<FieldError />
		</Field>,
	);
	for (const [text, message] of [
		["soon", "Enter a time like 9:30 AM"],
		["7:45", "Enter 8:00 AM or later"],
		["18:15", "Enter 6:00 PM or earlier"],
		["9:10", "The closest time is 9:15 AM"],
		["9:05", "The closest time is 9:00 AM"],
	] as const) {
		await userEvent.clear(input());
		await userEvent.type(input(), `${text}{Enter}`);
		expect(error()).toBe(message);
		expect(input().value).toBe(text);
	}
	await userEvent.clear(input());
	await userEvent.type(input(), "9:15");
	await userEvent.tab();
	expect(input().value).toBe("9:15 AM");
	expect(error()).toBeUndefined();
	await userEvent.click(screen.getByRole("button", { name: "Show times" }));
	expect(options()).toHaveLength(41);
	expect(screen.getByRole("option", { selected: true }).textContent).toBe(
		"9:15 AM",
	);
	await expectAccessible();
});

test("the list starts on the chosen time however it was opened", async () => {
	render(<TimePicker aria-label="Start" locale="en-US" defaultValue="14:30" />);
	const highlighted = () =>
		document.querySelector("[data-highlighted]")?.textContent;
	const toggle = screen.getByRole("button", { name: "Show times" });
	await userEvent.tab();
	await userEvent.keyboard("{ArrowDown}");
	expect(highlighted()).toBe("2:30 PM");
	await userEvent.keyboard("{ArrowDown}{Enter}");
	expect(input().value).toBe("3:00 PM");
	for (const opener of [toggle, input()]) {
		await userEvent.click(opener);
		expect(highlighted()).toBeUndefined();
		await userEvent.keyboard("{ArrowDown}");
		expect(highlighted()).toBe("3:00 PM");
		await userEvent.keyboard("{Escape}");
	}
	await userEvent.clear(input());
	await userEvent.type(input(), "3:0");
	await userEvent.keyboard("{ArrowDown}");
	expect(highlighted()).toBe("3:00 AM");
});
