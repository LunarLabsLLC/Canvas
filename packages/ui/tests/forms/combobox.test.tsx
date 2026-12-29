import { expect, mock, spyOn, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import {
	Combobox,
	type ComboboxItems,
	type ComboboxLoader,
} from "../../src/forms/combobox";
import { Field, FieldLabel } from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const regions: ComboboxItems = [
	{
		type: "group",
		label: "Europe",
		items: [
			{ value: "fra", label: "Frankfurt" },
			{ value: "lon", label: "London" },
		],
	},
	{ value: "gru", label: "São Paulo" },
	{ value: "sin", label: "Singapore", disabled: true },
	{ value: "iad", label: "Washington" },
];

const field = () => screen.getByRole<HTMLInputElement>("combobox");
const shown = () =>
	screen.queryAllByRole("option").map((option) => option.textContent);
const highlighted = () =>
	document.getElementById(field().getAttribute("aria-activedescendant") ?? "")
		?.textContent;

test("filters while typing, highlights the first match and picks it", async () => {
	const change = mock();
	const ref = createRef<HTMLInputElement>();
	render(
		<form>
			<Combobox
				ref={ref}
				aria-label="Region"
				name="region"
				items={regions}
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	expect(ref.current).toBe(field());
	await userEvent.tab();
	expect(document.activeElement).toBe(field());
	expect(field().getAttribute("aria-expanded")).toBe("false");
	await userEvent.keyboard("sao");
	expect(field().getAttribute("aria-expanded")).toBe("true");
	expect(shown()).toEqual(["São Paulo"]);
	expect(highlighted()).toBe("São Paulo");
	await expectAccessible();
	await userEvent.keyboard("{Enter}");
	expect(change).toHaveBeenLastCalledWith("gru", "item-press");
	expect(field().value).toBe("São Paulo");
	expect(field().getAttribute("aria-expanded")).toBe("false");
	expect(submitted(formOf(field()))).toEqual({ region: "gru" });
	expect(document.activeElement).toBe(field());
});

test("arrows open the whole list on the chosen option and skip disabled ones", async () => {
	render(<Combobox aria-label="Region" items={regions} defaultValue="gru" />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowDown}");
	expect(shown()).toHaveLength(5);
	expect(highlighted()).toBe("São Paulo");
	expect(screen.getByRole("group", { name: "Europe" })).toBeTruthy();
	await userEvent.keyboard("{ArrowDown}");
	expect(highlighted()).toBe("Washington");
	await userEvent.keyboard("{ArrowDown}");
	expect(highlighted()).toBe("Frankfurt");
	await userEvent.keyboard("{Escape}");
	expect(field().getAttribute("aria-expanded")).toBe("false");
	expect(field().value).toBe("São Paulo");
	await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
	expect(field().getAttribute("aria-expanded")).toBe("true");
	await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
	expect(field().getAttribute("aria-expanded")).toBe("false");
});

test("a click opens the list without a highlight and arrows start on the choice", async () => {
	render(<Combobox aria-label="Region" items={regions} defaultValue="gru" />);
	await userEvent.click(field());
	expect(shown()).toHaveLength(5);
	expect(highlighted()).toBeUndefined();
	await userEvent.keyboard("{ArrowUp}");
	expect(highlighted()).toBe("São Paulo");
	await userEvent.keyboard("{ArrowUp}");
	expect(highlighted()).toBe("London");
});

test("a strict value goes back to the last choice, or to nothing when emptied", async () => {
	const change = mock();
	render(
		<form>
			<Combobox
				aria-label="Region"
				name="region"
				items={regions}
				defaultValue="lon"
				onValueChange={(value) => change(value)}
			/>
		</form>,
	);
	await userEvent.clear(field());
	await userEvent.keyboard("nowhere");
	expect(shown()).toEqual([]);
	expect(
		screen.getAllByText("No matches").map((node) => node.className),
	).toContain("cv-menu-status");
	await expectAccessible();
	await userEvent.keyboard("{Enter}");
	expect(field().value).toBe("nowhere");
	await userEvent.tab();
	expect(field().value).toBe("London");
	expect(change).not.toHaveBeenCalled();

	await userEvent.clear(field());
	await userEvent.keyboard("FRANKFURT");
	await userEvent.tab();
	expect(change).toHaveBeenLastCalledWith("fra");
	await userEvent.clear(field());
	await userEvent.tab();
	expect(change).toHaveBeenLastCalledWith(null);
	expect(submitted(formOf(field()))).toEqual({});
});

test("custom values keep the text, and known labels keep their value", async () => {
	const submit = mock((event: { preventDefault(): void }) =>
		event.preventDefault(),
	);
	render(
		<form onSubmit={submit}>
			<Combobox
				allowCustomValue
				aria-label="Region"
				name="region"
				items={regions}
			/>
		</form>,
	);
	await userEvent.type(field(), "Moon base");
	expect(field().getAttribute("aria-expanded")).toBe("false");
	await userEvent.keyboard("{Enter}");
	expect(submit).toHaveBeenCalledTimes(1);
	expect(submitted(formOf(field()))).toEqual({ region: "Moon base" });
	await userEvent.clear(field());
	await userEvent.keyboard("lond");
	expect(highlighted()).toBeUndefined();
	await userEvent.keyboard("on");
	await userEvent.tab();
	expect(submitted(formOf(field()))).toEqual({ region: "lon" });
});

test("a pointer opens the list, picks and keeps focus in the field", async () => {
	render(<Combobox aria-label="Region" items={regions} />);
	await userEvent.click(screen.getByRole("button", { name: "Show options" }));
	expect(document.activeElement).toBe(field());
	await userEvent.click(screen.getByRole("option", { name: "Singapore" }));
	expect(field().value).toBe("");
	await userEvent.click(screen.getByRole("option", { name: "London" }));
	expect(field().value).toBe("London");
	expect(field().getAttribute("aria-expanded")).toBe("false");
	expect(document.activeElement).toBe(field());
});

function deferred() {
	const calls: {
		query: string;
		signal: AbortSignal;
		resolve(items: ComboboxItems): void;
		reject(): void;
	}[] = [];
	const load: ComboboxLoader = (query, signal) =>
		new Promise((resolve, reject) => {
			calls.push({ query, signal, resolve, reject: () => reject(new Error()) });
		});
	return { calls, load };
}

test("opening the list scrolls to the chosen option", async () => {
	const box = spyOn(
		Element.prototype,
		"getBoundingClientRect",
	).mockImplementation(function (this: Element) {
		const chosen = this.getAttribute("aria-selected") === "true";
		return new DOMRect(0, chosen ? 500 : 0, 100, chosen ? 20 : 100);
	});
	render(<Combobox aria-label="Region" items={regions} defaultValue="iad" />);
	await userEvent.click(screen.getByRole("button", { name: "Show options" }));
	expect(document.querySelector(".cv-menu")?.scrollTop).toBe(420);
	box.mockRestore();
});

test("loads options, drops answers to old queries and reports failures", async () => {
	const { calls, load } = deferred();
	render(
		<Combobox
			aria-label="Member"
			items={load}
			defaultValue="u1"
			getLabel={(id) => ({ u1: "Noor Haddad" })[id]}
		/>,
	);
	expect(field().value).toBe("Noor Haddad");
	expect(calls).toHaveLength(0);
	await userEvent.clear(field());
	await waitFor(() => expect(calls).toHaveLength(1));
	expect(screen.getByRole("listbox").getAttribute("aria-busy")).toBe("true");
	expect(screen.getAllByText("Loading")).toHaveLength(2);
	await expectAccessible();

	await userEvent.keyboard("mi");
	await waitFor(() => expect(calls.at(-1)?.query).toBe("mi"));
	expect(calls[0]?.signal.aborted).toBeTrue();
	await act(async () => calls[0]?.resolve(["Stale"]));
	expect(shown()).toEqual([]);
	await act(async () =>
		calls.at(-1)?.resolve([{ value: "u2", label: "Sato, M." }]),
	);
	expect(shown()).toEqual(["Sato, M."]);
	expect(highlighted()).toBe("Sato, M.");
	await userEvent.keyboard("{Enter}");
	expect(field().value).toBe("Sato, M.");

	await userEvent.keyboard("x");
	await waitFor(() => expect(calls.at(-1)?.query).toBe("Sato, M.x"));
	await act(async () => calls.at(-1)?.reject());
	expect(screen.getAllByText("Could not load the options")).toHaveLength(2);
	await userEvent.tab();
	expect(field().value).toBe("Sato, M.");
});

function Controlled({ onSearch }: { onSearch(text: string): void }) {
	const [value, setValue] = useState<string | null>("fra");
	return (
		<>
			<Combobox
				aria-label="Region"
				items={regions}
				value={value}
				onValueChange={(next, details) =>
					next === "iad" ? details.cancel() : setValue(next)
				}
				onInputValueChange={(text) => onSearch(text)}
				filter={(option, query) => option.value.startsWith(query)}
			/>
			<button type="button" onClick={() => setValue("lon")}>
				London
			</button>
		</>
	);
}

test("a controlled value wins over the text, and a change can be refused", async () => {
	const search = mock();
	render(<Controlled onSearch={search} />);
	await userEvent.clear(field());
	await userEvent.keyboard("ia");
	expect(search).toHaveBeenLastCalledWith("ia");
	expect(shown()).toEqual(["Washington"]);
	await userEvent.keyboard("{Enter}");
	expect(field().value).toBe("Frankfurt");
	await userEvent.keyboard("x");
	await userEvent.click(screen.getByRole("button", { name: "London" }));
	expect(field().value).toBe("London");
});

test("a field labels it, and a reset or disabled form is respected", async () => {
	render(
		<form aria-label="Server">
			<Field>
				<FieldLabel>Region</FieldLabel>
				<Combobox name="region" items={regions} defaultValue="fra" required />
			</Field>
			<Combobox
				aria-label="Zone"
				name="zone"
				items={["a"]}
				defaultValue="a"
				disabled
			/>
		</form>,
	);
	const region = screen.getByRole<HTMLInputElement>("combobox", {
		name: "Region",
	});
	await userEvent.clear(region);
	await userEvent.tab();
	const form = screen.getByRole<HTMLFormElement>("form");
	await act(async () => expect(form.checkValidity()).toBeFalse());
	await act(async () => form.reset());
	expect(region.value).toBe("Frankfurt");
	expect(form.checkValidity()).toBeTrue();
	expect(submitted(form)).toEqual({ region: "fra" });
	await expectAccessible();
});
