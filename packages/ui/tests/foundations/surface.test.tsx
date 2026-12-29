import { expect, test } from "bun:test";
import { space } from "@lunarlabs/canvas-tokens";
import { render, screen } from "@testing-library/react";
import { canvasCss } from "../../../css/scripts/assemble";
import type { Space } from "../../src/foundations/layout";
import { Surface } from "../../src/foundations/surface";

const css = await canvasCss();

test("a surface is a div until render picks another element", () => {
	render(
		<>
			<Surface data-testid="flat" />
			<Surface elevated className="notes" render={<article />} />
		</>,
	);
	const flat = screen.getByTestId("flat");
	expect(flat.tagName).toBe("DIV");
	expect(flat.className).toBe("cv-card");
	expect(screen.getByRole("article").className).toBe(
		"cv-card cv-card--elevated notes",
	);
});

test("every spacing step is a padding the stylesheet defines", () => {
	for (const step of Object.keys(space)) {
		const { container, unmount } = render(
			<Surface padding={Number(step) as Space} />,
		);
		expect((container.firstChild as HTMLElement).className).toBe(
			`cv-card cv-card--padding-${step}`,
		);
		expect(css).toMatch(
			new RegExp(
				`\\.cv-card--padding-${step} \\{\\s+padding: var\\(--cv-space-${step}\\);`,
			),
		);
		unmount();
	}
});
