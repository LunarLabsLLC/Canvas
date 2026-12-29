import { expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BarChart } from "../../src/charts/bar-chart";
import { expectAccessible } from "../support/axe";

const Chart = () => (
	<BarChart
		title="Change in requests"
		categories={["Mon", "Tue", "Wed", "Thu"]}
		series={[
			{ id: "change", label: "Change", values: [50, -50, null, 0], color: 2 },
		]}
		format={{ signDisplay: "exceptZero" }}
	/>
);

const bars = () => [...document.querySelectorAll<HTMLElement>(".cv-chart-bar")];

test("bars start at zero and point away from it", async () => {
	render(<Chart />);
	expect(
		bars().map(({ style, dataset }) => [
			style.getPropertyValue("--base"),
			style.getPropertyValue("--size"),
			"below" in dataset,
			"empty" in dataset,
		]),
	).toEqual([
		["50%", "50%", false, false],
		["0%", "50%", true, false],
		["50%", "0%", false, true],
		["50%", "0%", false, true],
	]);
	expect(bars().every(({ dataset }) => dataset.tone === "2")).toBe(true);
	await expectAccessible();
});

test("starts on the first category and tells missing from zero", async () => {
	const user = userEvent.setup();
	render(<Chart />);
	await user.tab();
	await user.tab();
	const plot = screen.getByRole("group", { name: "Change in requests" });
	const points = within(plot).getAllByRole("img");
	expect(document.activeElement).toBe(points[0] as HTMLElement);
	expect(points.map((point) => point.getAttribute("aria-label"))).toEqual([
		"Mon: +50",
		"Tue: -50",
		"Wed: No data",
		"Thu: 0",
	]);
	expect(
		document.getElementById(plot.getAttribute("aria-describedby") ?? "")
			?.textContent,
	).toBe("Change: lowest -50 (Tue), highest +50 (Mon).");
});
