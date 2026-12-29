import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Badge } from "../../src/foundations/badge";
import { Divider } from "../../src/foundations/divider";
import { Kbd } from "../../src/foundations/kbd";
import { Link } from "../../src/foundations/link";
import { Skeleton } from "../../src/foundations/skeleton";
import { Spinner } from "../../src/foundations/spinner";
import { expectAccessible } from "../support/axe";

test("marks render the right semantics and pass axe", async () => {
	render(
		<>
			<Badge tone="success">Live</Badge>
			<Badge>Draft</Badge>
			<Kbd>K</Kbd>
			<Link href="/docs">Docs</Link>
			<Divider />
			<Divider orientation="vertical" />
			<Spinner aria-label="Loading files" />
			<Skeleton data-testid="skeleton" />
		</>,
	);
	expect(screen.getByText("Live").className).toBe("cv-badge cv-badge--success");
	expect(screen.getByText("Draft").className).toBe("cv-badge");
	expect(screen.getByText("K").tagName).toBe("KBD");
	expect(screen.getByRole("link", { name: "Docs" }).className).toBe("cv-link");
	expect(
		screen
			.getAllByRole("separator")
			.map((line) => line.getAttribute("aria-orientation")),
	).toEqual(["horizontal", "vertical"]);
	expect(screen.getByRole("status", { name: "Loading files" })).toBeTruthy();
	expect(screen.getByTestId("skeleton").getAttribute("aria-hidden")).toBe(
		"true",
	);
	await expectAccessible();
});
