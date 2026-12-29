import { expect, test } from "bun:test";
import postcss from "postcss";
import { compile } from "tailwindcss";
import tailwind3, { type Config } from "tailwindcss-v3";
import { tailwindThemeCss } from "../../src/emit/tailwind";
import preset from "../../src/tailwind-preset";

const classes = [
	"bg-action-primary",
	"text-text-primary",
	"bg-primary-600/50",
	"rounded-md",
	"shadow-md",
	"font-heading",
	"font-extrabold",
	"text-2xl",
	"p-4",
	"z-modal",
	"duration-fast",
	"ease-spring-snappy",
	"md:p-8",
];

const expected = [
	"var(--cv-color-action-primary)",
	"var(--cv-color-text-primary)",
	"var(--cv-color-primary-600)",
	"var(--cv-radius-md)",
	"var(--cv-shadow-md)",
	"var(--cv-font-heading)",
	"var(--cv-font-weight-extrabold)",
	"var(--cv-text-2xl)",
	"var(--cv-text-2xl-line-height)",
	"var(--cv-text-2xl-letter-spacing)",
	"var(--cv-z-index-modal)",
	"var(--cv-duration-fast)",
	"var(--cv-spring-snappy)",
	"48rem",
];

test("Tailwind v4 compiles utilities from the theme file", async () => {
	const { build } = await compile(`${tailwindThemeCss()}@tailwind utilities;`);
	const css = build(classes);
	for (const value of [...expected, "calc(var(--cv-space-1) * 4)"])
		expect(css).toContain(value);
	expect(css).toContain("color-mix(");
});

test("Tailwind v3 compiles utilities from the preset", async () => {
	const config: Config = {
		presets: [preset],
		content: [{ raw: classes.join(" ") }],
		corePlugins: { preflight: false },
	};
	const { css } = await postcss([tailwind3(config)]).process(
		"@tailwind utilities;",
		{ from: undefined },
	);
	for (const value of [...expected, "var(--cv-space-4)"])
		expect(css).toContain(value);
	expect(css).toContain("calc(0.5 * 100%)");
});
