import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "../../../src/forms/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "../../../src/forms/field";
import { Input } from "../../../src/forms/input";
import { OTPInput } from "../../../src/forms/otp-input";
import { Radio, RadioGroup } from "../../../src/forms/radio-group";
import { Select } from "../../../src/forms/select";
import { Slider } from "../../../src/forms/slider";
import { Switch } from "../../../src/forms/switch";
import { submitted } from "../../support/form";

test("a form reset puts every control back to its first value", async () => {
	render(
		<form aria-label="Server">
			<Input aria-label="Name" name="name" defaultValue="web-1" />
			<Checkbox name="backups" defaultChecked>
				Backups
			</Checkbox>
			<Switch name="alerts">Alerts</Switch>
			<RadioGroup aria-label="Plan" name="plan" defaultValue="small">
				<Radio value="small">Small</Radio>
				<Radio value="large">Large</Radio>
			</RadioGroup>
			<Select
				aria-label="Region"
				name="region"
				items={["Frankfurt", "Helsinki"]}
				defaultValue="Frankfurt"
			/>
			<Slider aria-label="Memory" name="memory" defaultValue={20} />
			<OTPInput aria-label="Code" name="code" length={4} />
		</form>,
	);
	const form = screen.getByRole<HTMLFormElement>("form");
	const before = submitted(form);
	expect(before).toEqual({
		name: "web-1",
		backups: "on",
		plan: "small",
		region: "Frankfurt",
		memory: "20",
		code: "",
	});

	await userEvent.type(screen.getByLabelText("Name"), "2");
	await userEvent.click(screen.getByRole("checkbox"));
	await userEvent.click(screen.getByRole("switch"));
	await userEvent.click(screen.getByRole("radio", { name: "Large" }));
	await userEvent.click(screen.getByRole("combobox"));
	await userEvent.click(screen.getByRole("option", { name: "Helsinki" }));
	act(() => screen.getByRole("slider").focus());
	await userEvent.keyboard("{ArrowRight}");
	await userEvent.type(screen.getByLabelText("Code"), "12");
	expect(submitted(form)).toEqual({
		name: "web-12",
		alerts: "on",
		plan: "large",
		region: "Helsinki",
		memory: "21",
		code: "12",
	});

	await act(async () => form.reset());
	expect(submitted(form)).toEqual(before);
	expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
	expect(screen.getByRole("combobox").textContent).toBe("Frankfurt");
});

test("a field shows the browser's message until the value is valid", async () => {
	render(
		<form>
			<Field>
				<FieldLabel>Email</FieldLabel>
				<Input type="email" required />
				<FieldDescription>For receipts.</FieldDescription>
				<FieldError match="valueMissing">Enter an email.</FieldError>
			</Field>
		</form>,
	);
	const input = screen.getByRole<HTMLInputElement>("textbox", {
		name: /Email/,
	});
	const described = () =>
		(input.getAttribute("aria-describedby") ?? "")
			.split(" ")
			.map((id) => document.getElementById(id)?.textContent);
	expect(described()).toEqual(["For receipts."]);
	act(() => {
		input.form?.requestSubmit();
	});
	expect(document.activeElement).toBe(input);
	expect(input.getAttribute("aria-invalid")).toBe("true");
	expect(described()).toEqual(["For receipts.", "Enter an email."]);
	await userEvent.type(input, "a@b.c");
	expect(input.getAttribute("aria-invalid")).toBeNull();
	expect(described()).toEqual(["For receipts."]);
});
