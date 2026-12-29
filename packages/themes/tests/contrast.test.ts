import { describe, expect, test } from "bun:test";
import {
	composite,
	contrastRatio,
	type Rgb,
	resolveColor,
	type SemanticColorName,
	semantic,
	toRgb,
} from "@lunarlabs/canvas-tokens";
import { createTheme } from "../src/create/create";
import { type Theme, type ThemeName, themes } from "../src/themes";

const pages = ["background", "surface", "surface-elevated"] as const;
const texts = [
	"text-primary",
	"text-secondary",
	"text-tertiary",
	"text-accent",
] as const;
const statuses = ["success", "warning", "error", "info"] as const;
const states = ["", "-hover", "-active"] as const;
const interfaceParts = ["border-strong", "focus-ring"] as const;
const exempt = [
	"border",
	"text-disabled",
	"disabled",
	"action-primary-disabled",
	"action-secondary-disabled",
	...statuses.map((status) => `${status}-border` as const),
] as const;

interface Pair {
	foreground: SemanticColorName;
	background: SemanticColorName;
	page: (typeof pages)[number];
	kind: "text" | "interface";
}

const pairs: Pair[] = pages.flatMap((page) => {
	const pair = (
		kind: Pair["kind"],
		foreground: SemanticColorName,
		background: SemanticColorName,
	): Pair => ({ foreground, background, page, kind });
	const grounds = [page, "hover", "selected"] as const;
	return [
		...grounds.flatMap((ground) => [
			...texts.map((text) => pair("text", text, ground)),
			pair("interface", "focus-ring", ground),
		]),
		pair("interface", "border-strong", page),
		...statuses.flatMap((status) => [
			pair("text", `${status}-fg`, page),
			pair("text", `${status}-fg`, `${status}-bg`),
		]),
		...(["primary", "secondary", "danger"] as const).flatMap((action) =>
			states.map((state) =>
				pair("text", `on-action-${action}`, `action-${action}${state}`),
			),
		),
	];
});

function failures(theme: Theme): string[] {
	const highContrast = theme.name.startsWith("high-contrast");
	const required = highContrast
		? { text: 7, interface: 4.5 }
		: { text: 4.5, interface: 3 };
	const paint = (name: SemanticColorName, ground: Rgb) =>
		composite(resolveColor(theme.colors[name], theme.palette), ground);
	return pairs.flatMap(({ foreground, background, page, kind }) => {
		const base = toRgb(resolveColor(theme.colors[page], theme.palette));
		const ground = paint(background, base);
		const ratio = contrastRatio(paint(foreground, ground), ground);
		return ratio >= required[kind]
			? []
			: [
					`${foreground} on ${background} over ${page}: ${ratio.toFixed(2)} < ${required[kind]}`,
				];
	});
}

test("every semantic colour is either measured or exempt", () => {
	const measured = pairs.flatMap(({ foreground, background }) => [
		foreground,
		background,
	]);
	expect([...new Set<string>([...measured, ...exempt])].sort()).toEqual(
		Object.keys(semantic).sort(),
	);
	expect(interfaceParts.every((part) => measured.includes(part))).toBe(true);
});

describe("built-in themes", () => {
	test.each(Object.values(themes).map((theme) => [theme.name, theme] as const))(
		"%s meets its contrast level",
		(_, theme) => {
			expect(failures(theme)).toEqual([]);
		},
	);

	test.each(Object.values(themes).map((theme) => [theme.name, theme] as const))(
		"%s primary action stands out from the page",
		(_, { colors, palette }) => {
			const rgb = (name: SemanticColorName) =>
				toRgb(resolveColor(colors[name], palette));
			expect(
				contrastRatio(rgb("action-primary"), rgb("background")),
			).toBeGreaterThanOrEqual(3);
		},
	);
});

describe("custom accents", () => {
	const accents = [
		"#ffd400",
		"#001a4d",
		"#3b82f6",
		"#ff0055",
		"#808080",
		"#ffffff",
		"#000000",
		"oklch(0.7 0.3 150)",
	];
	const bases = Object.keys(themes) as ThemeName[];
	test.each(
		accents.flatMap((accent) => bases.map((base) => [accent, base] as const)),
	)("%s on %s stays readable", (accent, base) => {
		const theme = createTheme({ name: `${base}-custom`, base, accent });
		expect(failures(theme)).toEqual([]);
	});
});

test("detects an unreadable theme", () => {
	const { light } = themes;
	const broken = {
		...light,
		colors: { ...light.colors, "text-tertiary": "{color.neutral.300}" },
	};
	expect(failures(broken).length).toBeGreaterThan(0);
});
