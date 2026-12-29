import { afterEach, beforeEach, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Textarea } from "../../src/forms/textarea";

const area = () => screen.getByRole<HTMLTextAreaElement>("textbox");

const original = Object.getOwnPropertyDescriptor(globalThis, "CSS");

const supportSizing = (supported: boolean) =>
	Object.defineProperty(globalThis, "CSS", {
		configurable: true,
		value: { supports: () => supported },
	});

beforeEach(() => {
	Object.defineProperty(HTMLTextAreaElement.prototype, "scrollHeight", {
		configurable: true,
		get(this: HTMLTextAreaElement) {
			return this.value.split("\n").length * 20;
		},
	});
	supportSizing(false);
});

afterEach(() => {
	Reflect.deleteProperty(HTMLTextAreaElement.prototype, "scrollHeight");
	if (original) Object.defineProperty(globalThis, "CSS", original);
});

test("grows with CSS alone where field-sizing works", async () => {
	supportSizing(true);
	render(<Textarea aria-label="Notes" autoResize rows={4} />);
	expect(area().classList.contains("cv-input--auto")).toBeTrue();
	expect(area().style.getPropertyValue("--rows")).toBe("4");
	await userEvent.type(area(), "One{Enter}Two");
	expect(area().style.blockSize).toBe("");
});

test("measures the text elsewhere, including resets and new values", async () => {
	const notes = (value?: string) => (
		<form aria-label="Release">
			<Textarea
				aria-label="Notes"
				autoResize
				{...(value === undefined
					? { defaultValue: "One" }
					: { value, onChange: () => {} })}
			/>
		</form>
	);
	const { unmount } = render(notes());
	await userEvent.type(area(), "{Enter}Two{Enter}Three");
	expect(area().style.blockSize).toBe("60px");
	await act(async () => {
		screen.getByRole<HTMLFormElement>("form").reset();
		await new Promise(requestAnimationFrame);
	});
	expect(area().style.blockSize).toBe("20px");
	unmount();

	const { rerender } = render(notes("One\nTwo"));
	rerender(notes("One\nTwo\nThree\nFour"));
	expect(area().style.blockSize).toBe("80px");
});

test("keeps its size without autoResize", async () => {
	render(<Textarea aria-label="Notes" />);
	await userEvent.type(area(), "One{Enter}Two");
	expect(area().style.blockSize).toBe("");
});
