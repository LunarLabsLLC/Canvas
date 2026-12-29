import { expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	StatusStrip,
	type StatusStripItem,
} from "../../src/charts/status-strip";
import { expectAccessible } from "../support/axe";

const items: StatusStripItem[] = [
	{ id: "1", label: "Dec 27", status: "unknown" },
	{ id: "2", label: "Dec 28", status: "error", detail: "Down for 12 minutes" },
	{ id: "3", label: "Dec 29", status: "success" },
];

const strip = () => screen.getByRole("group", { name: "Uploads" });
const tip = () => document.querySelector(".cv-chart-tip")?.textContent;

test("names every period and counts each state", async () => {
	render(<StatusStrip title="Uploads" items={items} />);
	expect(
		within(strip())
			.getAllByRole("img")
			.map((cell) => cell.getAttribute("aria-label")),
	).toEqual([
		"Dec 27, No data",
		"Dec 28, Outage, Down for 12 minutes",
		"Dec 29, Operational",
	]);
	expect(
		document.getElementById(strip().getAttribute("aria-describedby") ?? "")
			?.textContent,
	).toBe("Operational: 1, Outage: 1, No data: 1.");
	expect(
		screen.getAllByRole("listitem").map(({ textContent }) => textContent),
	).toEqual(["Operational", "Outage", "No data"]);
	await expectAccessible();
});

test("starts on the latest period and shows details on the way back", async () => {
	const user = userEvent.setup();
	render(<StatusStrip title="Uploads" items={items} />);
	await user.tab();
	await user.tab();
	expect(tip()).toBe("Dec 29Operational");
	await user.keyboard("{ArrowLeft}");
	expect(tip()).toBe("Dec 28OutageDown for 12 minutes");
	await user.keyboard("{Escape}");
	expect(tip()).toBeUndefined();
});

test("the table lists details only when there are some", async () => {
	const user = userEvent.setup();
	const { rerender } = render(<StatusStrip title="Uploads" items={items} />);
	await user.click(screen.getByRole("button", { name: "Show as table" }));
	const headers = () =>
		screen.getAllByRole("columnheader").map(({ textContent }) => textContent);
	expect(headers()).toEqual(["Period", "Status", "Details"]);
	expect(screen.getByRole("cell", { name: "Outage" })).toBeDefined();
	await expectAccessible();
	rerender(<StatusStrip title="Uploads" items={items.slice(2)} />);
	expect(headers()).toEqual(["Period", "Status"]);
	rerender(<StatusStrip title="Uploads" items={[]} empty="Nothing yet" />);
	expect(screen.getByText("Nothing yet")).toBeDefined();
});
