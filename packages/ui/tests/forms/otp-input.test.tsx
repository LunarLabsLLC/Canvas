import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OTPInput } from "../../src/forms/otp-input";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const slots = () =>
	[...document.querySelectorAll(".cv-otp-slot")].map(
		(slot) => slot.textContent,
	);

test("typing fills the slots, letters are refused and the code submits", async () => {
	const change = mock();
	render(
		<form>
			<OTPInput
				aria-label="Code"
				name="code"
				length={4}
				onValueChange={(value) => change(value)}
			/>
		</form>,
	);
	const input = screen.getByRole("textbox", { name: "Code" });
	expect(input.getAttribute("autocomplete")).toBe("one-time-code");
	await userEvent.tab();
	await userEvent.keyboard("4x82");
	expect(slots()).toEqual(["4", "8", "2", ""]);
	await userEvent.keyboard("{Backspace}");
	expect(change).toHaveBeenLastCalledWith("48");
	await userEvent.keyboard("15");
	expect(submitted(formOf(input))).toEqual({ code: "4815" });
	await expectAccessible();
});

test("pasting a code with a dash keeps the digits", async () => {
	render(<OTPInput aria-label="Code" />);
	await userEvent.tab();
	await userEvent.paste("482-915");
	expect(slots().join("")).toBe("482915");
});
