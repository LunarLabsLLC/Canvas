import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Select, type SelectItems } from "../../src/forms/select";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const regions: SelectItems = [
	{
		type: "group",
		label: "Europe",
		items: [
			{ value: "fra", label: "Frankfurt" },
			{ value: "lon", label: "London" },
		],
	},
	{ value: "gru", label: "São Paulo", disabled: true },
	{ value: "iad", label: "Washington" },
];

test("opens, moves and picks from the keyboard, then returns focus", async () => {
	const change = mock();
	const ref = createRef<HTMLButtonElement>();
	render(
		<form>
			<Select
				ref={ref}
				aria-label="Region"
				name="region"
				items={regions}
				defaultValue="lon"
				onValueChange={(value: string | null) => change(value)}
			/>
		</form>,
	);
	const trigger = screen.getByRole("combobox", { name: "Region" });
	expect(ref.current).toBe(trigger as HTMLButtonElement);
	expect(trigger.textContent).toBe("London");
	await userEvent.tab();
	await userEvent.keyboard("{Enter}");
	expect(trigger.getAttribute("aria-expanded")).toBe("true");
	expect(screen.getByRole("group", { name: "Europe" })).toBeTruthy();
	expect(
		screen
			.getByRole("option", { name: "London" })
			.getAttribute("aria-selected"),
	).toBe("true");
	expect(
		screen
			.getByRole("option", { name: "São Paulo" })
			.getAttribute("aria-disabled"),
	).toBe("true");
	await expectAccessible();
	await userEvent.keyboard("{ArrowDown}{Enter}");
	expect(change).toHaveBeenCalledWith("iad");
	expect(trigger.textContent).toBe("Washington");
	expect(submitted(formOf(trigger))).toEqual({ region: "iad" });
	expect(trigger.getAttribute("aria-expanded")).toBe("false");
	expect(document.activeElement).toBe(trigger);
});

test("Escape closes without changing the value", async () => {
	const change = mock();
	render(
		<Select
			aria-label="Region"
			items={["Frankfurt", "London"]}
			placeholder="Choose a region"
			onValueChange={change}
		/>,
	);
	const trigger = screen.getByRole("combobox");
	expect(trigger.textContent).toBe("Choose a region");
	expect(trigger.hasAttribute("data-placeholder")).toBeTrue();
	await userEvent.click(trigger);
	await userEvent.keyboard("{ArrowDown}{Escape}");
	expect(trigger.getAttribute("aria-expanded")).toBe("false");
	expect(change).not.toHaveBeenCalled();
});

test("several values can be picked", async () => {
	render(
		<form>
			<Select
				multiple
				aria-label="Regions"
				name="regions"
				items={["Frankfurt", "London", "Washington"]}
				defaultValue={["Frankfurt"]}
			/>
		</form>,
	);
	const trigger = screen.getByRole("combobox");
	await userEvent.click(trigger);
	await userEvent.click(screen.getByRole("option", { name: "Washington" }));
	expect(submitted(formOf(trigger))).toEqual({
		regions: ["Frankfurt", "Washington"],
	});
});
