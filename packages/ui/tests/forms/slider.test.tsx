import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Slider } from "../../src/forms/slider";
import { expectAccessible } from "../support/axe";
import { formOf, submitted } from "../support/form";

const now = (element: Element) =>
	element.getAttribute("aria-valuenow") ?? (element as HTMLInputElement).value;

test("arrows, Page keys, Home and End move the thumb", async () => {
	const change = mock();
	render(
		<form>
			<Slider
				aria-label="Opacity"
				name="opacity"
				defaultValue={50}
				step={5}
				onValueChange={(value) => change(value)}
				showValue
			/>
		</form>,
	);
	const thumb = screen.getByRole("slider", { name: "Opacity" });
	await userEvent.tab();
	expect(document.activeElement).toBe(thumb);
	await userEvent.keyboard("{ArrowRight}");
	expect(now(thumb)).toBe("55");
	await userEvent.keyboard("{ArrowDown}{ArrowDown}");
	expect(now(thumb)).toBe("45");
	await userEvent.keyboard("{Home}");
	expect(now(thumb)).toBe("0");
	await userEvent.keyboard("{End}");
	expect(now(thumb)).toBe("100");
	expect(change).toHaveBeenLastCalledWith(100);
	expect(submitted(formOf(thumb))).toEqual({ opacity: "100" });
	expect(document.querySelector(".cv-slider-value")?.textContent).toBe("100");
	await expectAccessible();
});

test("ArrowRight lowers the value in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Slider aria-label="Opacity" defaultValue={50} />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowRight}");
	expect(now(screen.getByRole("slider"))).toBe("49");
	document.documentElement.removeAttribute("style");
});

test("a range names both thumbs and keeps them in order", async () => {
	render(
		<Slider
			aria-label="Price"
			defaultValue={[20, 22]}
			thumbLabels={["Lowest", "Highest"]}
		/>,
	);
	expect(screen.getByRole("group", { name: "Price" })).toBeTruthy();
	const lowest = screen.getByRole("slider", { name: "Lowest" });
	await userEvent.tab();
	await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
	expect(now(lowest)).toBe("22");
	expect(now(screen.getByRole("slider", { name: "Highest" }))).toBe("22");
	await expectAccessible();
});
