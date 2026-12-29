import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Checkbox } from "../../src/forms/checkbox";
import { Field, FieldLabel } from "../../src/forms/field";
import { Radio, RadioGroup } from "../../src/forms/radio-group";
import { Switch } from "../../src/forms/switch";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const checked = (element: Element) => element.getAttribute("aria-checked");

test("Space toggles checkboxes and switches, and both submit", async () => {
	render(
		<form>
			<Checkbox name="email" value="failures">
				Email me
			</Checkbox>
			<Switch name="deploys" defaultChecked>
				Automatic deploys
			</Switch>
		</form>,
	);
	const box = screen.getByRole("checkbox", { name: "Email me" });
	const toggle = screen.getByRole("switch", { name: "Automatic deploys" });
	expect(submitted(formOf(box))).toEqual({ deploys: "on" });
	await userEvent.tab();
	await userEvent.keyboard(" ");
	await userEvent.tab();
	await userEvent.keyboard(" ");
	expect([checked(box), checked(toggle)]).toEqual(["true", "false"]);
	expect(submitted(formOf(box))).toEqual({ email: "failures" });
	await expectAccessible();
});

function AllRegions() {
	const [state, setState] = useState<boolean | "indeterminate">(
		"indeterminate",
	);
	return (
		<Checkbox checked={state} onCheckedChange={setState}>
			All regions
		</Checkbox>
	);
}

test("an indeterminate checkbox reads mixed and resolves on press", async () => {
	render(<AllRegions />);
	const box = screen.getByRole("checkbox");
	expect(checked(box)).toBe("mixed");
	await userEvent.click(box);
	expect(checked(box)).toBe("true");
	await userEvent.keyboard(" ");
	expect(checked(box)).toBe("false");
});

test("a controlled switch waits for its owner", async () => {
	const change = mock();
	render(
		<Switch checked={false} onCheckedChange={(next) => change(next)}>
			Maintenance
		</Switch>,
	);
	const toggle = screen.getByRole("switch");
	await userEvent.click(screen.getByText("Maintenance"));
	expect(change).toHaveBeenCalledWith(true);
	expect(checked(toggle)).toBe("false");
});

test("disabled choices ignore the pointer and the keyboard", async () => {
	const change = mock();
	render(
		<>
			<Checkbox disabled onCheckedChange={change}>
				Email me
			</Checkbox>
			<Switch disabled onCheckedChange={change}>
				Deploys
			</Switch>
		</>,
	);
	await userEvent.click(screen.getByText("Email me"));
	await userEvent.click(screen.getByText("Deploys"));
	await userEvent.tab();
	expect(document.activeElement).toBe(document.body);
	expect(change).not.toHaveBeenCalled();
});

function Digest() {
	return (
		<form>
			<Field>
				<FieldLabel>Digest</FieldLabel>
				<RadioGroup name="digest" defaultValue="daily" orientation="horizontal">
					<Radio value="now">Right away</Radio>
					<Radio value="daily">Every morning</Radio>
					<Radio value="never" disabled>
						Never
					</Radio>
				</RadioGroup>
			</Field>
		</form>
	);
}

test("a radio group is one tab stop and arrows skip disabled choices", async () => {
	render(<Digest />);
	const group = screen.getByRole("radiogroup", { name: "Digest" });
	await userEvent.tab();
	expect(document.activeElement).toBe(
		screen.getByRole("radio", { name: "Every morning" }),
	);
	await userEvent.keyboard("{ArrowDown}");
	expect(submitted(formOf(group))).toEqual({ digest: "now" });
	await userEvent.keyboard("{ArrowUp}");
	expect(submitted(formOf(group))).toEqual({ digest: "daily" });
	await userEvent.tab();
	expect(document.activeElement).toBe(document.body);
	await expectAccessible();
});
