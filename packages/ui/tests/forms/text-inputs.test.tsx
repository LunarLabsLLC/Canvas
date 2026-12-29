import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { Input } from "../../src/forms/input";
import { PasswordInput } from "../../src/forms/password-input";
import { SearchInput } from "../../src/forms/search-input";
import { Textarea } from "../../src/forms/textarea";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

test("uncontrolled inputs submit what was typed", async () => {
	const input = createRef<HTMLInputElement>();
	const notes = createRef<HTMLTextAreaElement>();
	render(
		<form>
			<Input ref={input} aria-label="Name" name="name" defaultValue="lagoon" />
			<Textarea ref={notes} aria-label="Notes" name="notes" rows={3} />
			<SearchInput aria-label="Member" name="member" />
			<PasswordInput aria-label="Password" name="password" />
		</form>,
	);
	await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "-web");
	await userEvent.type(screen.getByRole("textbox", { name: "Notes" }), "Fast");
	await userEvent.type(screen.getByRole("searchbox"), "Noor");
	await userEvent.type(screen.getByLabelText("Password"), "correct horse");
	expect(submitted(formOf(screen.getByRole("searchbox")))).toEqual({
		name: "lagoon-web",
		notes: "Fast",
		member: "Noor",
		password: "correct horse",
	});
	expect(input.current?.className).toBe("cv-input");
	expect(notes.current?.getAttribute("rows")).toBe("3");
	await expectAccessible();
});

function Lowercase() {
	const [value, setValue] = useState("");
	return (
		<Input
			aria-label="Slug"
			value={value}
			onValueChange={(next) => setValue(next.toLowerCase())}
		/>
	);
}

test("a controlled input shows only the value it is given", async () => {
	render(<Lowercase />);
	const input = screen.getByRole<HTMLInputElement>("textbox");
	await userEvent.type(input, "ABC");
	expect(input.value).toBe("abc");
});

test("search clears from its button and returns to the field", async () => {
	const change = mock();
	render(
		<SearchInput
			aria-label="Member"
			defaultValue="Noor"
			clearLabel="Clear member"
			onValueChange={(value) => change(value)}
		/>,
	);
	const input = screen.getByRole<HTMLInputElement>("searchbox");
	await userEvent.click(screen.getByRole("button", { name: "Clear member" }));
	expect(input.value).toBe("");
	expect(change).toHaveBeenLastCalledWith("");
	expect(document.activeElement).toBe(input);
	expect(screen.queryByRole("button", { name: "Clear member" })).toBeNull();
});

test("the password toggle works from the keyboard and keeps the value", async () => {
	render(<PasswordInput aria-label="Password" defaultValue="secret" />);
	const input = screen.getByLabelText<HTMLInputElement>("Password");
	const toggle = screen.getByRole("button", { name: "Show password" });
	expect(input.type).toBe("password");
	expect(toggle.getAttribute("aria-pressed")).toBe("false");
	await userEvent.tab();
	await userEvent.tab();
	expect(document.activeElement).toBe(toggle);
	await userEvent.keyboard(" ");
	expect(input.type).toBe("text");
	expect(input.value).toBe("secret");
	expect(toggle.getAttribute("aria-pressed")).toBe("true");
});
