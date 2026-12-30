import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { cloneElement, type ReactElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { DataGrid } from "../../../src/data/data-grid";
import { DatePicker } from "../../../src/dates/date-picker";
import { DateRangePicker } from "../../../src/dates/date-range-picker";
import { TimePicker } from "../../../src/dates/time-picker";
import { ColorPicker } from "../../../src/forms/color-picker";
import { Combobox } from "../../../src/forms/combobox";
import { Field, FieldLabel } from "../../../src/forms/field";
import { Input } from "../../../src/forms/input";
import { MultiSelect } from "../../../src/forms/multi-select";
import { OTPInput } from "../../../src/forms/otp-input";
import { PasswordInput } from "../../../src/forms/password-input";
import { SearchInput } from "../../../src/forms/search-input";
import { TagsInput } from "../../../src/forms/tags-input";
import { Textarea } from "../../../src/forms/textarea";
import { submitted } from "../../support/form";

type Text = HTMLInputElement | HTMLTextAreaElement;

const control = (label: string) =>
	screen.getByLabelText<Text>(label, { selector: "input, textarea" });

async function hydrate(
	element: ReactElement,
	typed: Record<string, string>,
	focused?: string,
) {
	const container = document.createElement("div");
	container.innerHTML = renderToString(element);
	document.body.append(container);
	for (const [label, text] of Object.entries(typed))
		control(label).value = text;
	if (focused) {
		control(focused).focus();
		control(focused).setSelectionRange(1, 1);
	}
	const view = render(element, { container, hydrate: true });
	await act(async () => {});
	return view;
}

const zones = ["Frankfurt", "Helsinki"];

const drafts: [string, string, ReactElement][] = [
	["Code", "482", <OTPInput key="otp" aria-label="Code" />],
	["Hosts", "app", <TagsInput key="tags" aria-label="Hosts" />],
	["Zone", "Hel", <Combobox key="combobox" aria-label="Zone" items={zones} />],
	[
		"Zones",
		"Hel",
		<MultiSelect key="multi-select" aria-label="Zones" items={zones} />,
	],
	["Start", "14:3", <TimePicker key="time" aria-label="Start" />],
	["Renewal", "2026-1", <DatePicker key="date" aria-label="Renewal" />],
	["Start date", "2026-1", <DateRangePicker key="range" aria-label="Stay" />],
	["Colour code", "#0f7", <ColorPicker key="color" aria-label="Brand" />],
	[
		"Filter Name",
		"web",
		<DataGrid
			key="grid"
			aria-label="Servers"
			columns={[{ id: "name", header: "Name", filterable: true }]}
			rows={[{ name: "web-1" }]}
			getRowId={({ name }) => name}
		/>,
	],
];

test.each(drafts)(
	"%s keeps the text typed before hydration",
	async (label, text, element) => {
		const view = await hydrate(element, { [label]: text }, label);
		expect(control(label).value).toBe(text);
		expect(control(label).selectionStart).toBe(1);
		view.rerender(cloneElement(element));
		expect(control(label).value).toBe(text);
	},
);

function Profile({ onChange }: { onChange: (name: string) => void }) {
	const [form, setForm] = useState({
		name: "",
		notes: "Hello",
		password: "",
		member: "Noor",
	});
	const bind = (key: keyof typeof form) => ({
		"aria-label": key,
		value: form[key],
		onChange: () => onChange(key),
		onValueChange: (value: string) => setForm({ ...form, [key]: value }),
	});
	return (
		<>
			<Input {...bind("name")} />
			<Textarea {...bind("notes")} />
			<PasswordInput {...bind("password")} />
			<SearchInput {...bind("member")} />
			<output>{Object.values(form).join("|")}</output>
		</>
	);
}

test("controlled inputs hand the text typed before hydration to their owner", async () => {
	const changed: string[] = [];
	const profile = <Profile onChange={(key) => changed.push(key)} />;
	const typed = {
		name: "Ada",
		notes: "Hello there",
		password: "x",
		member: "",
	};
	await hydrate(profile, typed);
	expect(screen.getByRole("status").textContent).toBe("Ada|Hello there|x|");
	expect(changed).toEqual(["name", "notes", "password", "member"]);
	for (const [label, text] of Object.entries(typed))
		expect(control(label).value).toBe(text);
});

test("uncontrolled inputs keep the text typed before hydration", async () => {
	const form = (
		<form aria-label="Profile">
			<Field name="name">
				<FieldLabel>Name</FieldLabel>
				<Input defaultValue="Ada" />
			</Field>
			<Textarea aria-label="Notes" name="notes" defaultValue="Hello" />
			<SearchInput aria-label="Member" name="member" />
		</form>
	);
	await hydrate(form, { Name: "Ada L", Notes: "Hello there", Member: "Noor" });
	expect(submitted(screen.getByRole("form"))).toEqual({
		name: "Ada L",
		notes: "Hello there",
		member: "Noor",
	});
	expect(screen.getByLabelText("Clear search")).toBeTruthy();
});

test("a control left before hydration commits its text", async () => {
	const form = (
		<form aria-label="Server">
			<Combobox aria-label="Zone" name="zone" items={zones} />
			<DatePicker aria-label="Renewal" name="renewal" />
			<TagsInput aria-label="Hosts" name="hosts" />
		</form>
	);
	await hydrate(form, {
		Zone: "Helsinki",
		Renewal: "2026-12-29",
		Hosts: "app",
	});
	expect(submitted(screen.getByRole("form"))).toEqual({
		zone: "Helsinki",
		renewal: "2026-12-29",
		hosts: "app",
	});
	expect(control("Zone").getAttribute("aria-expanded")).toBe("false");
});

test("untouched inputs report no change", async () => {
	const seen: string[] = [];
	const report = {
		onValueChange: (value: string) => seen.push(value),
		onBlur: () => seen.push("blur"),
	};
	const inputs = (
		<>
			<Textarea aria-label="Notes" defaultValue={"one\r\ntwo"} {...report} />
			<Input aria-label="Beta" type="checkbox" {...report} />
		</>
	);
	const view = await hydrate(inputs, {});
	view.unmount();
	render(inputs);
	expect(seen).toEqual([]);
});
