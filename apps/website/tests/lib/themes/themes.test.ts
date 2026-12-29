import { describe, expect, test } from "bun:test";
import {
	presets,
	type ThemeSettings,
	themeNames,
} from "@lunarlabs/canvas-themes";
import { semantic } from "@lunarlabs/canvas-tokens";
import { fontChoices, nearestWeight } from "../../../src/lib/themes/fonts";
import {
	type HistoryAction,
	startHistory,
	themeHistory,
} from "../../../src/lib/themes/history";
import {
	decodeTheme,
	encodeTheme,
	MAX_SHARED_LENGTH,
} from "../../../src/lib/themes/share";

const encode = (value: unknown) =>
	btoa(JSON.stringify(value)).replaceAll("=", "");

describe("shared links", () => {
	test("restore the same settings", () => {
		const settings: ThemeSettings = {
			...presets[1],
			name: "studio",
			density: "compact",
			fonts: { mono: ["JetBrains Mono", "monospace"] },
			colors: { dark: { "text-accent": "#ffcc00" } },
		};
		const encoded = encodeTheme(settings) ?? "";
		expect(encoded).toMatch(/^[\w-]+$/);
		expect(decodeTheme(encoded)).toEqual(settings);
	});

	test("refuse a theme that does not fit", () => {
		const roles = Object.keys(semantic).map((role) => [role, "#767676"]);
		const colors = Object.fromEntries(
			themeNames.map((theme) => [theme, Object.fromEntries(roles)]),
		);
		expect(encodeTheme({ name: "a", colors })).toBeUndefined();
	});

	test.each([
		["", "unexpected characters"],
		["a b", "unexpected characters"],
		["<script>", "unexpected characters"],
		["A".repeat(MAX_SHARED_LENGTH + 1), "too long"],
		["AAAA", "damaged"],
		[encode([]), "theme must be an object"],
		[encode({ name: "ok", accent: "url(x)" }), "theme.accent must be"],
		[encode({ name: "ok", onload: "x" }), 'unknown field "onload"'],
	])("reject %p", (encoded, reason) => {
		expect(() => decodeTheme(encoded)).toThrow(reason);
	});
});

describe("history", () => {
	const run = (...actions: HistoryAction[]) =>
		actions.reduce(themeHistory, startHistory({ name: "canvas" }));
	const radius = (radiusScale: number, at: number): HistoryAction => ({
		type: "edit",
		control: "radius",
		at,
		change: { radiusScale },
	});

	test("merges a drag into one step", () => {
		const dragged = run(radius(1, 0), radius(2, 300), radius(3, 900));
		expect(dragged.past).toHaveLength(1);
		expect(themeHistory(dragged, { type: "undo" }).present).toEqual({
			name: "canvas",
		});
		expect(run(radius(1, 0), radius(2, 5000)).past).toHaveLength(2);
	});

	test("undo and redo walk the same steps", () => {
		const undone = run(
			radius(1, 0),
			radius(2, 5000),
			{ type: "undo" },
			{ type: "undo" },
			{ type: "undo" },
		);
		expect(undone.present).toEqual({ name: "canvas" });
		const redone = [1, 2].reduce(
			(state) => themeHistory(state, { type: "redo" }),
			undone,
		);
		expect(redone.present.radiusScale).toBe(2);
		expect(redone.future).toEqual([]);
	});

	test("an edit after undo drops the redo steps", () => {
		const state = run(radius(1, 0), { type: "undo" }, radius(3, 100));
		expect(state.future).toEqual([]);
		expect(state.present.radiusScale).toBe(3);
	});
});

test("a weight without a face falls to the one CSS font matching picks", () => {
	const wanted = [300, 400, 450, 500, 550, 700, 900];
	expect(
		wanted.map((weight) => nearestWeight([400, 500, 600, 800], weight)),
	).toEqual([400, 400, 500, 500, 600, 800, 800]);
	expect(nearestWeight([400, 600], 450)).toBe(400);
	expect(nearestWeight([400], 500)).toBe(400);
	expect(nearestWeight([], 400)).toBeUndefined();
});

test("every bundled font may be redistributed", async () => {
	const sources = Object.values(fontChoices)
		.flat()
		.flatMap(({ source }) => source ?? []);
	expect(sources.length).toBeGreaterThan(0);
	for (const source of sources) {
		const manifest = await import(`@fontsource/${source}/package.json`);
		expect(manifest.license, source).toBe("OFL-1.1");
	}
});
