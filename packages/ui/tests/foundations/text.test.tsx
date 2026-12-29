import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Heading, Text } from "../../src/foundations/text";
import { expectAccessible } from "../support/axe";

test("level picks the element and size only changes the look", async () => {
	render(
		<>
			<Heading level={1}>Projects</Heading>
			<Heading level={2} size="sm" tone="secondary">
				Archived
			</Heading>
		</>,
	);
	expect(
		screen.getByRole("heading", { level: 1, name: "Projects" }).className,
	).toBe("cv-heading");
	expect(
		screen.getByRole("heading", { level: 2, name: "Archived" }).className,
	).toBe("cv-heading cv-text--sm cv-text--secondary");
	await expectAccessible();
});

test("text is a paragraph until another element is asked for", () => {
	render(
		<>
			<Text>Ready</Text>
			<Text
				size="xs"
				weight="medium"
				numeric
				truncate
				render={<time dateTime="2026-12-29">29 December</time>}
			/>
		</>,
	);
	expect(screen.getByText("Ready").tagName).toBe("P");
	const time = screen.getByText("29 December");
	expect(time.tagName).toBe("TIME");
	expect(time.className).toBe(
		"cv-text cv-text--xs cv-text--medium cv-text--truncate cv-text--numeric",
	);
});
