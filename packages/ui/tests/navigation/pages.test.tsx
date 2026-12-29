import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb, Breadcrumbs } from "../../src/navigation/breadcrumbs";
import { Pagination } from "../../src/navigation/pagination";
import { expectAccessible } from "../support/axe";

test("breadcrumbs list links and mark the current page", async () => {
	render(
		<Breadcrumbs>
			<Breadcrumb href="/">Projects</Breadcrumb>
			<Breadcrumb render={<a href="/web">lagoon-web</a>} />
			<Breadcrumb current>Settings</Breadcrumb>
		</Breadcrumbs>,
	);
	expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
	expect(screen.getAllByRole("listitem")).toHaveLength(3);
	expect(
		screen.getAllByRole("link").map((link) => link.getAttribute("href")),
	).toEqual(["/", "/web"]);
	expect(screen.getByText("Settings").getAttribute("aria-current")).toBe(
		"page",
	);
	await expectAccessible();
});

test("pagination moves by page and by step, and stops at the ends", async () => {
	const change = mock();
	render(
		<Pagination
			pageCount={10}
			defaultPage={9}
			onPageChange={(p) => change(p)}
		/>,
	);
	const current = () =>
		document.querySelector("[aria-current=page]")?.textContent;
	expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
	expect(current()).toBe("9");
	const next = screen.getByRole("button", { name: "Next page" });
	next.focus();
	await userEvent.keyboard("{Enter}");
	expect(current()).toBe("10");
	await userEvent.keyboard("{Enter}");
	expect(current()).toBe("10");
	await userEvent.click(screen.getByRole("button", { name: "Page 1" }));
	expect(current()).toBe("1");
	expect(change.mock.calls).toEqual([[10], [1]]);
	await expectAccessible();
});
