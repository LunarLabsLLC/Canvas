import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { canvasCss } from "../../../css/scripts/assemble";
import { Container, Grid, Inline, Stack } from "../../src/foundations/layout";

const css = await canvasCss();

test("primitives take token spacing and any element", () => {
	render(
		<Container size="sm" render={<main />}>
			<Stack gap={6} align="start" justify="between" data-testid="stack">
				<Inline gap={0} wrap={false} render={<ul />}>
					<li>One</li>
				</Inline>
				<Grid columns={3} gap={4} className="files" data-testid="grid" />
			</Stack>
		</Container>,
	);
	expect(screen.getByRole("main").className).toBe(
		"cv-container cv-container--sm",
	);
	expect(screen.getByTestId("stack").className).toBe(
		"cv-stack cv-gap-6 cv-align-start cv-justify-between",
	);
	expect(screen.getByRole("list").className).toBe(
		"cv-inline cv-inline--nowrap cv-gap-0",
	);
	expect(screen.getByTestId("grid").className).toBe(
		"cv-grid cv-grid--3 cv-gap-4 files",
	);
	for (const element of document.querySelectorAll("[class]"))
		for (const name of element.classList)
			if (name !== "files") expect(css).toContain(`.${name}`);
});
