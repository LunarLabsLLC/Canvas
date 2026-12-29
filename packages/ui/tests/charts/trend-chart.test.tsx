import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TrendChart, type TrendChartProps } from "../../src/charts/trend-chart";
import { expectAccessible } from "../support/axe";

const Chart = (props: Partial<TrendChartProps>) => (
	<TrendChart
		title="Response time"
		categories={["09:00", "10:00", "11:00", "12:00"]}
		series={[
			{ id: "p50", label: "p50", values: [18, 21, null, 19] },
			{ id: "p95", label: "p95", values: [64, 72, 118, 88] },
		]}
		format={(value) => `${value} ms`}
		{...props}
	/>
);

const plot = () => screen.getByRole("group", { name: "Response time" });
const points = () => within(plot()).getAllByRole("img");
const toggle = () => screen.getByRole("button", { name: "Show as table" });
const tip = () => document.querySelector(".cv-chart-tip")?.textContent;
const describedBy = (element: Element) =>
	document.getElementById(element.getAttribute("aria-describedby") ?? "")
		?.textContent;

test("names the chart, describes it and names every point", async () => {
	render(<Chart limit={{ value: 100, label: "Target" }} />);
	expect(screen.getByRole("figure", { name: "Response time" })).toBeDefined();
	expect(describedBy(plot())).toBe(
		"p50: lowest 18 ms (09:00), highest 21 ms (10:00), latest 19 ms (12:00). p95: lowest 64 ms (09:00), highest 118 ms (11:00), latest 88 ms (12:00). Target: 100 ms.",
	);
	expect(points().map((point) => point.getAttribute("aria-label"))).toEqual([
		"09:00: p50 18 ms, p95 64 ms",
		"10:00: p50 21 ms, p95 72 ms",
		"11:00: p50 No data, p95 118 ms",
		"12:00: p50 19 ms, p95 88 ms",
	]);
	expect(
		screen.getAllByRole("listitem").map(({ textContent }) => textContent),
	).toEqual(["p50", "p95", "Target 100 ms"]);
	await expectAccessible();
});

test("a description replaces the generated one", () => {
	render(<Chart description="Slow since the 11:00 release." />);
	expect(describedBy(plot())).toBe("Slow since the 11:00 release.");
});

test("is one tab stop that starts on the latest point", async () => {
	const user = userEvent.setup();
	render(
		<>
			<Chart />
			<button type="button">After</button>
		</>,
	);
	await user.tab();
	expect(document.activeElement).toBe(toggle());
	await user.tab();
	expect(document.activeElement).toBe(points()[3] as HTMLElement);
	expect(tip()).toBe("12:0019 msp5088 msp95");
	await user.keyboard("{ArrowLeft}");
	expect(document.activeElement).toBe(points()[2] as HTMLElement);
	expect(tip()).toBe("11:00No datap50118 msp95");
	await user.keyboard("{Home}{ArrowLeft}");
	expect(document.activeElement).toBe(points()[0] as HTMLElement);
	await user.keyboard("{End}{ArrowRight}");
	expect(document.activeElement).toBe(points()[3] as HTMLElement);
	await user.tab();
	expect(document.activeElement).toBe(
		screen.getByRole("button", { name: "After" }),
	);
	expect(tip()).toBeUndefined();
	await user.tab({ shift: true });
	expect(document.activeElement).toBe(points()[3] as HTMLElement);
});

test("arrow keys follow the reading direction", async () => {
	const user = userEvent.setup();
	render(
		<div dir="rtl" style={{ direction: "rtl" }}>
			<Chart />
		</div>,
	);
	await user.tab();
	await user.tab();
	await user.keyboard("{ArrowRight}");
	expect(document.activeElement).toBe(points()[2] as HTMLElement);
	await user.keyboard("{ArrowLeft}");
	expect(document.activeElement).toBe(points()[3] as HTMLElement);
});

test("Escape hides the values and keeps focus", async () => {
	const user = userEvent.setup();
	render(<Chart />);
	await user.tab();
	await user.tab();
	await user.keyboard("{Escape}");
	expect(tip()).toBeUndefined();
	expect(document.activeElement).toBe(points()[3] as HTMLElement);
	await user.keyboard("{ArrowLeft}");
	expect(tip()).toStartWith("11:00");
});

test("the pointer shows the values of the nearest point", () => {
	render(<Chart limit={{ value: 100, label: "Target" }} />);
	fireEvent.pointerOver(points()[1] as HTMLElement);
	expect(tip()).toBe("10:0021 msp5072 msp95100 msTarget");
	fireEvent.pointerLeave(plot());
	expect(tip()).toBeUndefined();
});

test("the button swaps the chart for a table", async () => {
	const user = userEvent.setup();
	const change = mock();
	render(<Chart onTableShownChange={change} labels={{ category: "Time" }} />);
	expect(toggle().getAttribute("aria-pressed")).toBe("false");
	await user.click(toggle());
	expect(change.mock.calls[0]?.[0]).toBe(true);
	expect(toggle().getAttribute("aria-pressed")).toBe("true");
	expect(document.activeElement).toBe(toggle());
	const table = screen.getByRole("table", { name: "Response time" });
	expect(
		within(table)
			.getAllByRole("row")
			.map((row) => [...row.children].map(({ textContent }) => textContent)),
	).toEqual([
		["Time", "p50", "p95"],
		["09:00", "18 ms", "64 ms"],
		["10:00", "21 ms", "72 ms"],
		["11:00", "No data", "118 ms"],
		["12:00", "19 ms", "88 ms"],
	]);
	expect(screen.queryByRole("group")).toBeNull();
	await expectAccessible();
	await user.click(toggle());
	expect(plot()).toBeDefined();
});

test("a controlled table view waits for its owner", async () => {
	const user = userEvent.setup();
	const change = mock();
	const { rerender } = render(
		<Chart tableShown={false} onTableShownChange={change} />,
	);
	await user.click(toggle());
	expect(change).toHaveBeenCalledTimes(1);
	expect(screen.queryByRole("table")).toBeNull();
	rerender(<Chart tableShown onTableShownChange={change} />);
	expect(screen.getByRole("table")).toBeDefined();
});

test("a chart without values says so", async () => {
	render(<Chart categories={[]} series={[]} empty="No readings yet" />);
	expect(screen.getByText("No readings yet")).toBeDefined();
	expect(screen.queryByRole("group")).toBeNull();
	await expectAccessible();
});

test("shorter data moves the tab stop to a point that exists", () => {
	const { rerender } = render(<Chart />);
	fireEvent.focus(points()[3] as HTMLElement);
	rerender(<Chart categories={["09:00", "10:00"]} />);
	expect(points().map(({ tabIndex }) => tabIndex)).toEqual([-1, 0]);
	expect(tip()).toStartWith("10:00");
});

test("numbers follow the format and the locale", () => {
	render(
		<Chart
			locale="de"
			format={{ style: "unit", unit: "millisecond" }}
			series={[{ id: "one", label: "One", values: [1200.5, 9000, 18000, 400] }]}
		/>,
	);
	expect(points()[0]?.getAttribute("aria-label")).toBe("09:00: 1.200,5 ms");
	expect(screen.queryByRole("list")).toBeNull();
});
