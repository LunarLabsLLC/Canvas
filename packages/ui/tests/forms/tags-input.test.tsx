import { expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field, FieldError, FieldLabel } from "../../src/forms/field";
import { TagsInput } from "../../src/forms/tags-input";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const input = () => screen.getByRole<HTMLInputElement>("textbox");
const tags = () =>
	screen.queryAllByRole("listitem").map((item) => item.textContent);

test("Enter, a separator and leaving the field each add a tag once", async () => {
	const change = mock();
	const submit = mock((event: { preventDefault(): void }) =>
		event.preventDefault(),
	);
	render(
		<form onSubmit={submit}>
			<TagsInput
				aria-label="Labels"
				name="label"
				placeholder="Add a label"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	expect(input().placeholder).toBe("Add a label");
	await userEvent.type(input(), "api{Enter}");
	expect(screen.getByText("api added").getAttribute("aria-live")).toBe(
		"polite",
	);
	expect(change).toHaveBeenLastCalledWith(["api"], "input-commit");
	expect(submit).not.toHaveBeenCalled();
	await userEvent.type(input(), " web ,api,");
	expect(screen.getByText("web added")).toBeDefined();
	expect(tags()).toEqual(["api", "web"]);
	await userEvent.type(input(), "ops");
	await userEvent.tab();
	expect(screen.getByText("ops added")).toBeDefined();
	expect(tags()).toEqual(["api", "web", "ops"]);
	expect(input().value).toBe("");
	expect(submitted(formOf(input()))).toEqual({ label: ["api", "web", "ops"] });
	await expectAccessible();
	await userEvent.type(input(), "{Enter}");
	expect(submit).toHaveBeenCalledTimes(1);
});

test("a pasted list is split, and plain text pastes as usual", async () => {
	const change = mock();
	render(
		<TagsInput
			aria-label="Hosts"
			onValueChange={(value, { reason }) => change(value, reason)}
		/>,
	);
	await userEvent.click(input());
	await userEvent.paste("db-1\ndb-2, db-3;db-1\t");
	expect(change).toHaveBeenCalledTimes(1);
	expect(change).toHaveBeenLastCalledWith(["db-1", "db-2", "db-3"], "paste");
	expect(screen.getByText("db-1, db-2, db-3 added")).toBeDefined();
	await userEvent.paste("db-4");
	expect(input().value).toBe("db-4");
	expect(tags()).toHaveLength(3);
});

test("announces only accepted tags, once per commit", async () => {
	render(
		<TagsInput
			aria-label="Labels"
			defaultValue={["api"]}
			getAddedMessage={(labels) => `Added: ${labels.join(" and ")}`}
			validate={(tag) => (tag === "bad" ? "Invalid" : undefined)}
			onValueChange={(next, details) => {
				if (next.includes("cancel")) details.cancel();
			}}
		/>,
	);
	const region = document.querySelector('[aria-live="polite"]');
	expect(region?.textContent).toBe("");
	await userEvent.type(input(), "cancel{Enter}");
	expect(region?.textContent).toBe("");
	await userEvent.clear(input());
	await userEvent.paste("api,web,bad,ops,web");
	expect(region?.textContent).toBe("Added: web and ops");
	expect(document.activeElement).toBe(input());
});

test("a controlled list only announces additions its owner accepts", async () => {
	const { rerender } = render(<TagsInput aria-label="Labels" value={[]} />);
	await userEvent.click(input());
	await userEvent.paste("web,ops");
	const region = document.querySelector('[aria-live="polite"]');
	expect(region?.textContent).toBe("");
	rerender(<TagsInput aria-label="Labels" value={["Web"]} />);
	expect(region?.textContent).toBe("Web added");
	rerender(<TagsInput aria-label="Labels" value={[]} />);
	rerender(<TagsInput aria-label="Labels" value={["web"]} />);
	expect(region?.textContent).toBe("Web added");
});

test("Backspace, Delete and the arrows reach and remove tags", async () => {
	render(
		<TagsInput aria-label="Hosts" defaultValue={["a", "b", "c", "d", "e"]} />,
	);
	const focused = () => document.activeElement?.getAttribute("aria-label");
	await userEvent.tab();
	expect(focused()).toBe("Hosts");
	await userEvent.keyboard("{Backspace}");
	expect(tags()).toEqual(["a", "b", "c", "d"]);
	expect(screen.getByText("e removed").getAttribute("aria-live")).toBe(
		"polite",
	);
	expect(focused()).toBe("Hosts");
	await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
	expect(focused()).toBe("Remove c");
	await userEvent.keyboard("{Delete}");
	expect(tags()).toEqual(["a", "b", "d"]);
	expect(focused()).toBe("Remove d");
	await userEvent.keyboard("{Backspace}");
	expect(focused()).toBe("Remove b");
	await userEvent.keyboard("{Home}");
	expect(focused()).toBe("Remove a");
	await userEvent.keyboard("{ArrowRight}{ArrowRight}");
	expect(focused()).toBe("Hosts");
	await userEvent.keyboard("x{Backspace}");
	expect(tags()).toEqual(["a", "b"]);
	await userEvent.click(screen.getByRole("button", { name: "Remove a" }));
	expect(tags()).toEqual(["b"]);
	expect(focused()).toBe("Hosts");
});

test("arrows follow a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<TagsInput aria-label="Hosts" defaultValue={["a", "b"]} />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowRight}");
	expect(document.activeElement?.getAttribute("aria-label")).toBe("Remove b");
	await userEvent.keyboard("{ArrowLeft}");
	expect(document.activeElement).toBe(input());
	document.documentElement.removeAttribute("style");
});

test("a refused tag stays editable, shows why and blocks the form", async () => {
	render(
		<form aria-label="Invite">
			<Field>
				<FieldLabel>Emails</FieldLabel>
				<TagsInput
					name="email"
					validate={(tag, all) => {
						if (!tag.includes("@")) return `${tag} is not an email address`;
						return all.length >= 2 ? "Invite two people at most" : undefined;
					}}
				/>
				<FieldError />
			</Field>
		</form>,
	);
	const form = screen.getByRole<HTMLFormElement>("form");
	await userEvent.click(input());
	await userEvent.paste("ada@example.com, noor");
	expect(tags()).toEqual(["ada@example.com"]);
	expect(input().value).toBe("noor");
	expect(input().getAttribute("aria-invalid")).toBe("true");
	const error = screen.getByText("noor is not an email address");
	expect(input().getAttribute("aria-describedby")).toBe(error.id);
	await act(async () => expect(form.checkValidity()).toBeFalse());
	await expectAccessible();
	await userEvent.type(input(), "@example.com");
	expect(screen.queryByText("noor is not an email address")).toBeNull();
	await userEvent.keyboard("{Enter}");
	expect(tags()).toHaveLength(2);
	expect(form.checkValidity()).toBeTrue();
	await userEvent.type(input(), "mika@example.com");
	await userEvent.tab();
	expect(document.activeElement).not.toBe(input());
	expect(screen.getByText("Invite two people at most")).toBeTruthy();
});

test("required needs a tag, and a reset restores the first ones", async () => {
	render(
		<form aria-label="Server">
			<TagsInput
				aria-label="Labels"
				name="label"
				defaultValue={["web"]}
				required
			/>
		</form>,
	);
	const form = screen.getByRole<HTMLFormElement>("form");
	expect(form.checkValidity()).toBeTrue();
	await userEvent.type(input(), "{Backspace}");
	expect(form.checkValidity()).toBeFalse();
	expect(submitted(form)).toEqual({});
	await userEvent.type(input(), "api");
	await act(async () => form.reset());
	expect(tags()).toEqual(["web"]);
	expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe("");
	expect(input().value).toBe("");
});

test("a disabled or read-only list keeps its tags", async () => {
	const { rerender } = render(
		<TagsInput aria-label="Hosts" name="host" value={["a"]} disabled />,
	);
	expect(input().disabled).toBeTrue();
	expect(screen.queryByRole("button")).toBeNull();
	rerender(<TagsInput aria-label="Hosts" value={["a"]} readOnly />);
	await userEvent.type(input(), "{Backspace}");
	expect(tags()).toEqual(["a"]);
	expect(screen.queryByRole("button")).toBeNull();
});
