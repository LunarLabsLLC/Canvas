import { afterEach, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPicker } from "../../src/forms/color-picker";
import { Field, FieldError, FieldLabel } from "../../src/forms/field";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

afterEach(() => {
	document.documentElement.style.direction = "";
	Reflect.deleteProperty(window, "EyeDropper");
});

const slider = (name: string) =>
	screen.getByRole<HTMLInputElement>("slider", { name });
const focusOn = (name: string) => act(() => slider(name).focus());
const code = () => screen.getByRole<HTMLInputElement>("textbox");
const focused = () => document.activeElement?.getAttribute("aria-label");
const area = () => document.querySelector(".cv-color-area") as HTMLElement;

test("the area is one tab stop, and the arrows set both axes", async () => {
	const change = mock();
	render(
		<form>
			<ColorPicker
				aria-label="Accent"
				name="accent"
				defaultValue="#ff0000"
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	await userEvent.tab();
	expect(focused()).toBe("Saturation");
	await userEvent.keyboard("{ArrowLeft}");
	expect(change).toHaveBeenLastCalledWith("#ff0303", "step-key");
	expect(slider("Saturation").getAttribute("aria-valuetext")).toBe("99%");
	await userEvent.keyboard("{ArrowDown}");
	expect(focused()).toBe("Brightness");
	expect(slider("Saturation").tabIndex).toBe(-1);
	await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}{PageDown}");
	expect(slider("Brightness").value).toBe("79");
	await userEvent.keyboard("{Home}");
	expect(focused()).toBe("Saturation");
	expect(code().value).toBe("#c9c9c9");
	expect(submitted(formOf(code()))).toEqual({ accent: "#c9c9c9" });
	await userEvent.tab();
	expect(focused()).toBe("Hue");
	await expectAccessible();
});

test("the hue survives a colour without one", async () => {
	render(<ColorPicker aria-label="Accent" defaultValue="#0000ff" />);
	focusOn("Saturation");
	await userEvent.keyboard("{Home}");
	expect(code().value).toBe("#ffffff");
	focusOn("Hue");
	await userEvent.keyboard("{ArrowRight}");
	expect(slider("Hue").value).toBe("241");
	expect(slider("Hue").getAttribute("aria-valuetext")).toBe("241°");
	focusOn("Saturation");
	await userEvent.keyboard("{End}");
	expect(code().value).toBe("#0400ff");
});

test("dragging in the area follows the pointer and the direction", () => {
	const change = mock();
	render(
		<ColorPicker
			aria-label="Accent"
			defaultValue="#ff0000"
			onValueChange={(value, { reason }) => change(value, reason)}
		/>,
	);
	area().getBoundingClientRect = () => new DOMRect(0, 0, 200, 100);
	area().setPointerCapture = () => {};
	const at = (clientX: number, clientY: number) => ({
		clientX,
		clientY,
		button: 0,
		pointerId: 1,
	});
	fireEvent.pointerMove(area(), at(10, 10));
	expect(change).not.toHaveBeenCalled();
	fireEvent.pointerDown(area(), at(100, 50));
	expect(change).toHaveBeenLastCalledWith("#804040", "drag");
	expect(focused()).toBe("Saturation");
	fireEvent.pointerMove(area(), at(500, -20));
	expect(change).toHaveBeenLastCalledWith("#ff0000", "drag");
	fireEvent.pointerUp(area());
	document.documentElement.style.direction = "rtl";
	fireEvent.pointerDown(area(), at(200, 0));
	expect(change).toHaveBeenLastCalledWith("#ffffff", "drag");
});

test("a code is typed in any format and shown in the chosen one", async () => {
	const change = mock();
	render(
		<ColorPicker
			aria-label="Accent"
			format="rgb"
			onValueChange={(value, { reason }) => change(value, reason)}
		/>,
	);
	expect(code().value).toBe("rgb(0 0 0)");
	await userEvent.clear(code());
	await userEvent.type(code(), "#0f766e80{Enter}");
	expect(change).toHaveBeenLastCalledWith(
		"rgb(15 118 110 / 0.5)",
		"input-commit",
	);
	expect(slider("Opacity").value).toBe("50");
	await userEvent.click(
		screen.getByRole("combobox", { name: "Colour format" }),
	);
	await userEvent.click(screen.getByRole("option", { name: "HEX" }));
	expect(code().value).toBe("#0f766e80");
	expect(change).toHaveBeenCalledTimes(1);
	await userEvent.clear(code());
	await userEvent.tab();
	expect(code().value).toBe("#0f766e80");
});

test("a code that cannot be read stays with its reason", async () => {
	render(
		<form>
			<Field name="accent">
				<FieldLabel>Accent</FieldLabel>
				<ColorPicker defaultValue="#0f766e" />
				<FieldError />
			</Field>
		</form>,
	);
	const error = () => document.querySelector(".cv-field-error")?.textContent;
	expect(screen.getByRole("group", { name: "Accent" })).toBeDefined();
	await userEvent.clear(code());
	await userEvent.type(code(), "teal{Enter}");
	expect(error()).toBe("Enter a colour like #0f766e");
	expect(code().value).toBe("teal");
	expect(code().getAttribute("aria-invalid")).toBe("true");
	expect(submitted(formOf(code()))).toEqual({ accent: "#0f766e" });
	await expectAccessible();
	focusOn("Hue");
	await userEvent.keyboard("{ArrowRight}");
	expect(error()).toBeUndefined();
	expect(code().value).toMatch(/^#0f76/);
	act(() => formOf(code()).reset());
	expect(code().value).toBe("#0f766e");
});

test("resetting the form reports the first colour once", async () => {
	const change = mock();
	render(
		<form>
			<ColorPicker
				aria-label="Accent"
				name="accent"
				defaultValue="#0f766e80"
				swatches={["#0f766e80", "#1d4ed8"]}
				onValueChange={(value, { reason }) => change(value, reason)}
			/>
		</form>,
	);
	await userEvent.click(screen.getByRole("radio", { name: "#1d4ed8" }));
	expect(change).toHaveBeenLastCalledWith("#1d4ed8", "swatch-press");
	act(() => formOf(code()).reset());
	expect(change).toHaveBeenCalledTimes(2);
	expect(change).toHaveBeenLastCalledWith("#0f766e80", "reset");
	expect(submitted(formOf(code())).accent).toBe("#0f766e80");
});

test("swatches are named radios that follow the colour", async () => {
	render(
		<ColorPicker
			aria-label="Accent"
			alpha={false}
			defaultValue="rgb(15 118 110)"
			swatches={[
				{ value: "#0f766e", label: "Lagoon" },
				{ value: "oklch(1 0 0)", label: "White" },
			]}
		/>,
	);
	const checked = () =>
		screen.queryByRole("radio", { checked: true })?.getAttribute("aria-label");
	expect(checked()).toBe("Lagoon");
	await userEvent.click(screen.getByRole("radio", { name: "White" }));
	expect(code().value).toBe("#ffffff");
	expect(checked()).toBe("White");
	await userEvent.clear(code());
	await userEvent.type(code(), "#12345678{Enter}");
	expect(code().value).toBe("#123456");
	expect(checked()).toBeUndefined();
	expect(screen.queryByRole("slider", { name: "Opacity" })).toBeNull();
	await expectAccessible();
});

test("the eyedropper shows up only where the browser has one", async () => {
	const { unmount } = render(<ColorPicker aria-label="Accent" />);
	const name = "Pick a colour from the screen";
	expect(screen.queryByRole("button", { name })).toBeNull();
	unmount();
	const open = mock(async () => ({ sRGBHex: "#1d4ed8" }));
	Object.defineProperty(window, "EyeDropper", {
		configurable: true,
		value: class {
			open = open;
		},
	});
	const change = mock();
	render(
		<ColorPicker
			aria-label="Accent"
			onValueChange={(value, { reason }) => change(value, reason)}
		/>,
	);
	await userEvent.click(screen.getByRole("button", { name }));
	expect(change).toHaveBeenLastCalledWith("#1d4ed8", "eye-dropper");
	open.mockImplementation(() => Promise.reject(new Error("AbortError")));
	await userEvent.click(screen.getByRole("button", { name }));
	expect(code().value).toBe("#1d4ed8");
	await expectAccessible();
});

test("read-only and disabled pickers keep their colour", async () => {
	const change = mock();
	const { rerender } = render(
		<ColorPicker
			readOnly
			aria-label="Accent"
			value="#0f766e"
			swatches={["#1d4ed8"]}
			onValueChange={change}
		/>,
	);
	for (const name of ["Saturation", "Hue", "Opacity"]) {
		focusOn(name);
		await userEvent.keyboard("{ArrowLeft}");
	}
	await userEvent.click(screen.getByRole("radio"));
	expect(change).not.toHaveBeenCalled();
	rerender(<ColorPicker disabled aria-label="Accent" value="#0f766e" />);
	expect(slider("Saturation").disabled && slider("Hue").disabled).toBe(true);
	expect(code().disabled).toBe(true);
	await expectAccessible();
});
