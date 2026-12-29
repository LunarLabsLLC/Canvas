import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Sparkline } from "../../src/charts/sparkline";
import { expectAccessible } from "../support/axe";

test("reads as one image with its range and latest value", async () => {
	render(<Sparkline label="Requests" values={[12, null, 46, 31]} />);
	expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
		"Requests: lowest 12, highest 46, latest 31.",
	);
	await expectAccessible();
});

test("marks the latest value only when there is one", () => {
	const { container, rerender } = render(
		<Sparkline label="Requests" values={[12, 46]} />,
	);
	expect(container.querySelectorAll(".cv-chart-dot")).toHaveLength(1);
	rerender(<Sparkline label="Requests" values={[12, 46, null]} />);
	expect(container.querySelectorAll(".cv-chart-dot")).toHaveLength(0);
	rerender(<Sparkline label="Requests" values={[null]} />);
	expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
		"Requests: No data",
	);
});
