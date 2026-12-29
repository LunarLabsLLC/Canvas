import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Progress } from "../../src/foundations/progress";
import { expectAccessible } from "../support/axe";

const bar = () => screen.getByRole("progressbar");

test.each([
	[3, 4, "3", "75"],
	[-5, 100, "0", "0"],
	[250, 100, "100", "100"],
])("value %p of %p reads %p", (value, max, now, fill) => {
	render(<Progress aria-label="Upload" value={value} max={max} />);
	expect(bar().getAttribute("aria-valuenow")).toBe(now);
	expect(bar().style.getPropertyValue("--progress")).toBe(fill);
});

test.each(["linear", "circular"] as const)(
	"%s progress without a value is indeterminate",
	async (variant) => {
		render(<Progress aria-label="Upload" variant={variant} />);
		expect(bar().hasAttribute("aria-valuenow")).toBeFalse();
		expect(bar().style.getPropertyValue("--progress")).toBe("");
		await expectAccessible();
	},
);
