import { expect, mock, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field, FieldLabel } from "../../src/forms/field";
import { MultiSelect } from "../../src/forms/multi-select";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const regions = [
	{ value: "fra", label: "Frankfurt" },
	{ value: "lon", label: "London" },
	{ value: "sin", label: "Singapore", disabled: true },
	{ value: "iad", label: "Washington" },
];

const field = () => screen.getByRole<HTMLInputElement>("combobox");
const tags = () =>
	screen.queryAllByRole("listitem").map((item) => item.textContent);

test("picks several values from the keyboard and stays open", async () => {
	const change = mock();
	render(
		<form>
			<MultiSelect
				aria-label="Regions"
				name="region"
				items={regions}
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	await userEvent.tab();
	await userEvent.keyboard("lon{Enter}");
	expect(change).toHaveBeenLastCalledWith(["lon"], "item-press");
	expect(field().value).toBe("");
	expect(field().getAttribute("aria-expanded")).toBe("true");
	expect(screen.getByRole("listbox").getAttribute("aria-multiselectable")).toBe(
		"true",
	);
	await expectAccessible();
	await userEvent.keyboard("{ArrowDown}{Enter}");
	expect(tags()).toEqual(["London", "Washington"]);
	expect(submitted(formOf(field()))).toEqual({ region: ["lon", "iad"] });
	expect(
		screen
			.getByRole("option", { name: "Washington" })
			.getAttribute("aria-selected"),
	).toBe("true");
	await userEvent.keyboard("{Enter}{Escape}");
	expect(tags()).toEqual(["London"]);
	expect(field().getAttribute("aria-expanded")).toBe("false");
	await userEvent.keyboard("{Backspace}");
	expect(change).toHaveBeenLastCalledWith([], "tag-remove");
	expect(document.activeElement).toBe(field());
});

test("a pointer toggles options and removes tags without losing focus", async () => {
	render(
		<MultiSelect aria-label="Regions" items={regions} defaultValue={["fra"]} />,
	);
	await userEvent.click(field());
	await userEvent.click(screen.getByRole("option", { name: "London" }));
	await userEvent.click(screen.getByRole("option", { name: "Singapore" }));
	expect(tags()).toEqual(["Frankfurt", "London"]);
	await userEvent.click(
		screen.getByRole("button", { name: "Remove Frankfurt" }),
	);
	expect(tags()).toEqual(["London"]);
	expect(document.activeElement).toBe(field());
	await userEvent.keyboard("zzz");
	expect(screen.queryAllByRole("option")).toHaveLength(0);
	await userEvent.tab();
	expect(field().value).toBe("");
	expect(field().getAttribute("aria-expanded")).toBe("false");
});

test("keeps labels of loaded options after the list changes", async () => {
	render(
		<MultiSelect
			aria-label="Members"
			items={async (query) =>
				query
					? [{ value: "u2", label: "Mika Sato" }]
					: [{ value: "u3", label: "Priya Raman" }]
			}
			defaultValue={["u1"]}
			getLabel={(id) => (id === "u1" ? "Noor Haddad" : undefined)}
		/>,
	);
	await userEvent.click(field());
	await userEvent.click(
		await screen.findByRole("option", { name: "Priya Raman" }),
	);
	await userEvent.keyboard("mika");
	await userEvent.click(
		await screen.findByRole("option", { name: "Mika Sato" }),
	);
	await waitFor(() =>
		expect(tags()).toEqual(["Noor Haddad", "Priya Raman", "Mika Sato"]),
	);
});

test("works inside a field, with required and reset", async () => {
	render(
		<form aria-label="Server">
			<Field>
				<FieldLabel>Regions</FieldLabel>
				<MultiSelect
					name="region"
					items={regions}
					defaultValue={["fra"]}
					required
				/>
			</Field>
		</form>,
	);
	const form = screen.getByRole<HTMLFormElement>("form");
	expect(screen.getByRole("combobox", { name: "Regions" })).toBe(field());
	await userEvent.type(field(), "{Backspace}");
	await act(async () => expect(form.checkValidity()).toBeFalse());
	expect(document.activeElement).toBe(field());
	await act(async () => form.reset());
	expect(form.checkValidity()).toBeTrue();
	expect(submitted(form)).toEqual({ region: "fra" });
	await expectAccessible();
});
