import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { Checkbox } from "../../src/forms/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "../../src/forms/field";
import { Input } from "../../src/forms/input";
import { OTPInput } from "../../src/forms/otp-input";
import { PasswordInput } from "../../src/forms/password-input";
import { SearchInput } from "../../src/forms/search-input";
import { Select } from "../../src/forms/select";
import { Slider } from "../../src/forms/slider";
import { Textarea } from "../../src/forms/textarea";
import { expectAccessible } from "../support/axe";

const describedBy = (element: Element) =>
	(element.getAttribute("aria-describedby") ?? "")
		.split(" ")
		.map((id) => document.getElementById(id)?.textContent);

test.each<[string, string, ReactElement]>([
	["Input", "textbox", <Input key="0" />],
	["Textarea", "textbox", <Textarea key="0" />],
	["SearchInput", "searchbox", <SearchInput key="0" />],
	["Select", "combobox", <Select key="0" items={["Frankfurt"]} />],
	["Slider", "slider", <Slider key="0" />],
	["OTPInput", "textbox", <OTPInput key="0" />],
])(
	"%s takes its name, hint and error from the field",
	async (_, role, control) => {
		render(
			<Field invalid>
				<FieldLabel>Region</FieldLabel>
				{control}
				<FieldDescription>Closest to your users.</FieldDescription>
				<FieldError>Choose a region.</FieldError>
			</Field>,
		);
		const element = screen.getByRole(role, { name: "Region" });
		expect(describedBy(element)).toContain("Closest to your users.");
		expect(describedBy(element)).toContain("Choose a region.");
		expect(element.getAttribute("aria-invalid")).toBe("true");
		await expectAccessible();
	},
);

test("PasswordInput takes its name and state from the field", async () => {
	render(
		<Field disabled>
			<FieldLabel>Password</FieldLabel>
			<PasswordInput />
			<FieldDescription>At least 12 characters.</FieldDescription>
		</Field>,
	);
	const input = screen.getByLabelText<HTMLInputElement>("Password");
	expect(input.disabled).toBeTrue();
	expect(describedBy(input)).toEqual(["At least 12 characters."]);
	await expectAccessible();
});

test("a choice keeps its own label inside a field", async () => {
	render(
		<Field>
			<Checkbox>Email me</Checkbox>
			<FieldDescription>Only when a build fails.</FieldDescription>
		</Field>,
	);
	const box = screen.getByRole("checkbox", { name: "Email me" });
	expect(describedBy(box)).toEqual(["Only when a build fails."]);
	await userEvent.click(screen.getByText("Email me"));
	expect(box.getAttribute("aria-checked")).toBe("true");
	await expectAccessible();
});

test("the error stays away until the field is invalid", () => {
	render(
		<Field>
			<FieldLabel>Domain</FieldLabel>
			<Input />
			<FieldError>Use a dot.</FieldError>
		</Field>,
	);
	expect(screen.queryByText("Use a dot.")).toBeNull();
	expect(screen.getByRole("textbox").hasAttribute("aria-invalid")).toBeFalse();
});
