import { afterEach, expect, test } from "bun:test";
import { act, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import {
	Timeline,
	type TimelineItem,
	type TimelineProps,
} from "../../src/data/timeline";
import { expectAccessible } from "../support/axe";

const items: TimelineItem[] = [
	{
		id: "live",
		time: "2026-12-29T23:30:00Z",
		title: "edge-router went live",
		description: "Took 48 seconds.",
		status: "success",
	},
	{ id: "note", time: "2026-12-29T09:05:00Z", title: "Timeout changed" },
	{
		id: "failed",
		time: "2026-12-28T17:00:00Z",
		title: "search-index failed",
		status: "error",
	},
];

const Activity = (props: Partial<TimelineProps>) => (
	<Timeline
		aria-label="Activity"
		items={items}
		locale="en-GB"
		timeZone="UTC"
		{...props}
	/>
);

const headings = (level: number) =>
	screen
		.getAllByRole("heading", { level })
		.map(({ textContent }) => textContent?.replace(",", ""));

const text = (element: Element) =>
	[...element.querySelectorAll("[role=img], .cv-timeline-title, time")].map(
		(part) => part.getAttribute("aria-label") ?? part.textContent,
	);

const testZone = process.env.TZ;
afterEach(() => {
	process.env.TZ = testZone ?? "UTC";
});

test("days are headed lists that read status, title, then time", async () => {
	render(<Activity />);
	expect(headings(3)).toEqual([
		"Tuesday 29 December 2026",
		"Monday 28 December 2026",
	]);
	const day = screen.getByRole("list", { name: /29 December 2026/ });
	expect(within(day).getAllByRole("listitem")).toHaveLength(2);
	expect(text(day)).toEqual([
		"Success",
		"edge-router went live",
		"23:30",
		"Timeout changed",
		"09:05",
	]);
	expect(day.querySelector("time")?.dateTime).toBe("2026-12-29T23:30:00.000Z");
	await expectAccessible();
});

test("days follow the time zone", () => {
	render(<Activity timeZone="Asia/Tokyo" headingLevel={4} />);
	expect(headings(4)).toEqual([
		"Wednesday 30 December 2026",
		"Tuesday 29 December 2026",
	]);
});

test("without days it is one list with full dates", async () => {
	render(<Activity groupByDay={false} />);
	expect(screen.queryByRole("heading")).toBeNull();
	expect(
		within(screen.getByRole("list", { name: "Activity" })).getAllByRole(
			"listitem",
		),
	).toHaveLength(3);
	expect(document.querySelector("time")?.textContent).toBe(
		"29 Dec 2026, 23:30",
	);
	await expectAccessible();
});

test("formats, status names and markers can be replaced", () => {
	render(
		<Activity
			dayFormat={(day) => (day.getUTCDate() === 29 ? "Today" : "Yesterday")}
			timeFormat={{ hour: "numeric", hour12: true }}
			labels={{ error: "Fehler" }}
			items={items.map((item) => ({ ...item, marker: <svg /> }))}
		/>,
	);
	expect(headings(3)).toEqual(["Today", "Yesterday"]);
	expect(screen.getByRole("img", { name: "Fehler" }).innerHTML).toBe(
		"<svg></svg>",
	);
	expect(document.querySelector("time")?.textContent).toBe("11 pm");
});

test("the server draws UTC, then the page moves to the reader's zone", async () => {
	const page = document.createElement("main");
	document.body.append(page);
	page.innerHTML = renderToString(<Activity timeZone={undefined} />);
	expect(headings(3)[0]).toBe("Tuesday 29 December 2026");
	process.env.TZ = "Asia/Tokyo";
	const problems: unknown[] = [];
	const root = await act(async () =>
		hydrateRoot(page, <Activity timeZone={undefined} />, {
			onRecoverableError: (error) => problems.push(error),
		}),
	);
	expect(problems).toEqual([]);
	expect(headings(3)[0]).toBe("Wednesday 30 December 2026");
	act(() => root.unmount());
	page.remove();
});
