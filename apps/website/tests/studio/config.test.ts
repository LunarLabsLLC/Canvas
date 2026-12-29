import { expect, test } from "bun:test";
import { catalog, tools } from "../../../playground/src/config/catalog";
import "../../../playground/src/config/icons";
import "../../../playground/src/config/motion";
import {
	decode,
	encode,
	limit,
	select,
} from "../../../playground/src/config/share";
import reference from "../../src/generated/reference.json";
import { effects } from "../../src/lib/motion";

test("all registry items and effects have editable, shareable defaults", () => {
	expect(catalog.Components.map((item) => item.name)).toEqual(
		reference.map((item) => item.name),
	);
	expect(catalog.Motion.map((item) => item.name)).toEqual(
		effects.map((item) => item.effect),
	);
	for (const tool of tools)
		for (const { name, fields } of catalog[tool]) {
			if (tool !== "Themes") expect(fields.length).toBeGreaterThan(0);
			const config = select(tool, name);
			expect(decode(encode(config))).toEqual(config);
		}
});

const button = select("Components", "button");
const from = (raw: unknown) => decode(encodeURIComponent(JSON.stringify(raw)));
test("rejects oversized, obsolete, malformed and undeclared input", () => {
	expect(() => decode("x".repeat(limit + 1))).toThrow("too long");
	expect(() => decode("%C0")).toThrow("Invalid");
	expect(() => from({ ...button, v: 0 })).toThrow("version");
	for (const patch of [
		{ tool: "__proto__" },
		{ frame: "constructor" },
		{ dark: 1 },
		{ extra: null },
		{ values: [] },
		{ name: "../../index" },
		{ theme: { name: "a", accent: "url(https://bad.test)" } },
	])
		expect(() => from({ ...button, ...patch })).toThrow();
	for (const values of [
		{ src: "https://bad.test" },
		{ onClick: "alert(1)" },
		{ "Button.disabled": 1 },
		{ "Button.variant": "other" },
		JSON.parse('{"__proto__": {}}'),
	])
		expect(() => from({ ...button, values })).toThrow();
	for (const text of [
		"<script>",
		"javascript:alert(1)",
		"https://bad.test/a.js",
		"{alert(1)}",
		"x".repeat(97),
	])
		expect(() =>
			from({ ...button, values: { "Button.children": text } }),
		).toThrow();
	for (const values of [
		{ size: -1 },
		{ stroke: 1.3 },
		{ style: "thin" },
		{ colour: '" onload="alert(1)' },
	])
		expect(() => from({ ...select("Icons", "heart"), values })).toThrow();
});
test("preserves international text and nested theme settings", () => {
	const config = {
		...button,
		values: { ...button.values, "Button.children": "Créer 東京" },
		theme: {
			name: "clay",
			radiusScale: 0.5,
			colors: { light: { background: "#f2f2f2" } },
		},
	};
	expect(decode(encode(config))).toEqual(config);
});
