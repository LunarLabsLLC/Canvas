import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Button } from "../../src/foundations/button";
import { IconButton } from "../../src/foundations/icon-button";
import { expectAccessible } from "../support/axe";

test("Enter and Space press a button, which never submits by accident", async () => {
	const press = mock();
	render(<Button onClick={press}>Publish</Button>);
	await userEvent.tab();
	await userEvent.keyboard("{Enter} ");
	const button = screen.getByRole("button", { name: "Publish" });
	expect(press).toHaveBeenCalledTimes(2);
	expect(button).toHaveProperty("type", "button");
	expect(button.hasAttribute("aria-busy")).toBeFalse();
	expect(button.hasAttribute("aria-disabled")).toBeFalse();
});

test("passes ref, native attributes and class names through", () => {
	const ref = createRef<HTMLButtonElement>();
	render(
		<Button
			ref={ref}
			variant="danger"
			size="sm"
			className="wide"
			type="submit"
			name="action"
			value="delete"
		>
			Delete
		</Button>,
	);
	expect(ref.current?.className).toBe(
		"cv-button cv-button--danger cv-button--sm wide",
	);
	expect(ref.current).toHaveProperty("type", "submit");
	expect(ref.current).toHaveProperty("value", "delete");
});

test("a disabled button ignores the pointer and leaves the tab order", async () => {
	const press = mock();
	render(
		<Button disabled onClick={press}>
			Publish
		</Button>,
	);
	await userEvent.tab();
	expect(document.activeElement).toBe(document.body);
	await userEvent.click(screen.getByRole("button"));
	expect(press).not.toHaveBeenCalled();
});

test("a loading button keeps its name and focus but does nothing", async () => {
	const press = mock();
	const submit = mock((event: React.FormEvent) => event.preventDefault());
	render(
		<form onSubmit={submit}>
			<Button type="submit" loading onClick={press}>
				Publish
			</Button>
		</form>,
	);
	await userEvent.tab();
	const button = screen.getByRole("button", { name: "Publish" });
	expect(document.activeElement).toBe(button);
	expect(button.getAttribute("aria-busy")).toBe("true");
	expect(button.getAttribute("aria-disabled")).toBe("true");
	await userEvent.keyboard("{Enter}");
	await userEvent.click(button);
	expect(press).not.toHaveBeenCalled();
	expect(submit).not.toHaveBeenCalled();
});

test("renders as a link without button attributes", async () => {
	const press = mock((event: React.MouseEvent) => event.preventDefault());
	const { rerender } = render(
		<Button render={<a href="/docs">Docs</a>} onClick={press} />,
	);
	const link = screen.getByRole("link", { name: "Docs" });
	expect(link.className).toBe("cv-button");
	expect(link.hasAttribute("type")).toBeFalse();
	await userEvent.click(link);
	expect(press).toHaveBeenCalledTimes(1);

	rerender(
		<Button disabled render={<a href="/docs">Docs</a>} onClick={press} />,
	);
	await userEvent.click(link);
	expect(link.getAttribute("aria-disabled")).toBe("true");
	expect(press).toHaveBeenCalledTimes(1);
});

test("buttons in every state pass axe", async () => {
	render(
		<>
			<Button>Publish</Button>
			<Button loading>Saving</Button>
			<Button disabled>Locked</Button>
			<IconButton aria-label="Add a file">
				<svg viewBox="0 0 16 16" aria-hidden="true" />
			</IconButton>
		</>,
	);
	expect(
		screen.getByRole("button", { name: "Add a file" }).className,
	).toContain("cv-button--icon");
	await expectAccessible();
});
