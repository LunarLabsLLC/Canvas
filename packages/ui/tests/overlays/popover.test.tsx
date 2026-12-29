import { expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../src/foundations/button";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "../../src/overlays/popover";
import { Tooltip } from "../../src/overlays/tooltip";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

test("a popover opens, closes on Escape or outside, and hands focus back", async () => {
	render(
		<>
			<Popover>
				<PopoverTrigger render={<Button />}>Share</PopoverTrigger>
				<PopoverContent>
					<PopoverTitle>Share preview</PopoverTitle>
					<PopoverDescription>Anyone can view it.</PopoverDescription>
					<input aria-label="Link" />
				</PopoverContent>
			</Popover>
			<p>Elsewhere</p>
		</>,
	);
	const trigger = screen.getByRole("button", { name: "Share" });
	expect(trigger.getAttribute("aria-expanded")).toBe("false");
	await userEvent.tab();
	await userEvent.keyboard(" ");
	const popover = await screen.findByRole("dialog", { name: "Share preview" });
	expect(trigger.getAttribute("aria-expanded")).toBe("true");
	await waitFor(() =>
		expect(popover.contains(document.activeElement)).toBeTrue(),
	);
	await expectAccessible();
	await userEvent.keyboard("{Escape}");
	await gone("dialog");
	expect(document.activeElement).toBe(trigger);

	await userEvent.click(trigger);
	await screen.findByRole("dialog");
	await userEvent.click(screen.getByText("Elsewhere"));
	await gone("dialog");
});

test("a tooltip describes its control on focus and leaves on Escape", async () => {
	const press = mock();
	render(
		<Tooltip content="Add a file" delay={0} closeDelay={0}>
			<Button onClick={press}>Add</Button>
		</Tooltip>,
	);
	await userEvent.tab();
	const tooltip = await screen.findByRole("tooltip");
	const button = screen.getByRole("button", { name: "Add" });
	expect(tooltip.textContent).toBe("Add a file");
	expect(button.getAttribute("aria-describedby")).toBe(tooltip.id);
	expect(button.className).toBe("cv-button");
	await expectAccessible();
	await userEvent.keyboard("{Escape}");
	await gone("tooltip");
	await userEvent.keyboard("{Enter}");
	expect(press).toHaveBeenCalledTimes(1);
});
