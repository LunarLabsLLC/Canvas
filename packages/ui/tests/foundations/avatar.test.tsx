import { expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar } from "../../src/foundations/avatar";
import { expectAccessible } from "../support/axe";

const image = () => screen.getByRole("img").querySelector("img");

test.each([
	["Noor Haddad", "NH"],
	["Ana Maria de Souza", "AS"],
	["  Ines  ", "I"],
	["ömer 😀", "Ö😀"],
	["", ""],
])("%p falls back to %p", (name, initials) => {
	render(<Avatar name={name} />);
	expect(screen.getByRole("img").textContent).toBe(initials);
});

test("shows the image and is named once", async () => {
	render(<Avatar name="Noor Haddad" src="/noor.png" size="lg" />);
	expect(image()?.getAttribute("src")).toBe("/noor.png");
	expect(image()?.getAttribute("alt")).toBe("");
	expect(screen.getByRole("img", { name: "Noor Haddad" }).className).toBe(
		"cv-avatar cv-avatar--lg",
	);
	await expectAccessible();
});

test("drops a broken image and tries again with a new one", () => {
	const { rerender } = render(<Avatar name="Noor Haddad" src="/gone.png" />);
	fireEvent.error(image() as HTMLImageElement);
	expect(image()).toBeNull();
	rerender(<Avatar name="Noor Haddad" src="/noor.png" />);
	expect(image()?.getAttribute("src")).toBe("/noor.png");
});

test("falls back when the image failed before React attached", () => {
	const loading = Object.getOwnPropertyDescriptor(
		HTMLImageElement.prototype,
		"complete",
	) as PropertyDescriptor;
	Object.defineProperty(HTMLImageElement.prototype, "complete", {
		...loading,
		get: () => true,
	});
	render(<Avatar name="Noor Haddad" src="/gone.png" />);
	Object.defineProperty(HTMLImageElement.prototype, "complete", loading);
	expect(image()).toBeNull();
});
