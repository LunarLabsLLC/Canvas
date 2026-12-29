import { afterAll, expect, test } from "bun:test";
import { themes } from "@lunarlabs/canvas-themes";
import { iconStyles, itemTypes } from "../src/data";
import { contrastReport } from "../src/tools/theme";
import { connect, data, textsOf } from "./support";

const client = await connect();
afterAll(() => client.close());

async function call(name: string, input: Record<string, unknown> = {}) {
	const result = await client.callTool({ name, arguments: input });
	const texts = textsOf(result);
	return { failed: result.isError === true, texts, text: texts.join("\n\n") };
}

const names = async (input: Record<string, unknown>) =>
	Array.from(
		(await call("search", input)).text.matchAll(/^- (\S+) \(/gm),
		([, name]) => name,
	);

test("every tool is marked read-only and refuses unknown fields", async () => {
	const { tools } = await client.listTools();
	expect(tools.map(({ name }) => name)).toEqual([
		"search",
		"get_item",
		"get_install_command",
		"get_icon",
		"generate_theme",
	]);
	for (const { annotations, inputSchema } of tools) {
		expect(annotations).toMatchObject({
			readOnlyHint: true,
			destructiveHint: false,
			openWorldHint: false,
		});
		expect(inputSchema.additionalProperties).toBe(false);
	}
});

test("the item names in the tool descriptions exist", async () => {
	const { tools } = await client.listTools();
	const [, examples = ""] =
		/such as (button[^"]+)"/.exec(JSON.stringify(tools)) ?? [];
	const named = examples.split(/, | or /);
	expect(named).toHaveLength(3);
	for (const name of named)
		expect((await call("get_item", { name })).failed, name).toBe(false);
});

test("search ranks names first and reads descriptions, parts and tags", async () => {
	expect((await names({ query: "button" }))[0]).toBe("button");
	expect((await names({ query: "date picker", type: "ui" }))[0]).toBe(
		"date-picker",
	);
	expect(await names({ query: "modal", type: "ui" })).toContain("dialog");
	expect(await names({ query: "DialogActions" })).toContain("dialog");
	expect(await names({ query: "cv-badge", type: "css" })).toContain(
		"css/badge",
	);
	expect(await names({ query: "pulse", type: "icon" })).toContain("activity");
});

test("search lists each type and respects the limit", async () => {
	for (const type of itemTypes) {
		const { text } = await call("search", { type, limit: 3 });
		const total =
			data.items.filter((item) => item.type === type).length +
			(type === "icon" ? data.icons.length : 0);
		expect(text).toStartWith(`${total} found, 3 shown.`);
	}
	expect((await call("search", { query: "zzzz" })).text).toStartWith(
		'Nothing matches "zzzz".',
	);
});

test("every item has a reference with its install command", async () => {
	expect(data.items.length).toBeGreaterThan(200);
	for (const { name, type, title, accessibility } of data.items) {
		const { failed, text } = await call("get_item", { name });
		expect(failed, name).toBe(false);
		expect(text, name).toContain(`Install: canvas add ${name}\n`);
		if (type === "ui") {
			expect(text, name).toContain(`# ${title} for React`);
			expect(text, name).toContain("```tsx");
			for (const section of ["Props", "Keyboard", "Accessibility"])
				expect(text, name).toContain(`\n## ${section}\n`);
		} else if (type === "block" || type === "motion")
			expect(text, name).toContain("```ts");
		if (type !== "css")
			for (const note of accessibility) expect(text, name).toContain(note);
	}
});

test("an item lists its props, pattern and dependencies", async () => {
	const { text } = await call("get_item", { name: "combobox" });
	expect(text).toContain("npm packages: react@>=19");
	expect(text).toMatch(/Registry items it installs too: .*css\/base/);
	expect(text).toMatch(/\| `\w+` \| `.+` \|/);
	expect(text).toContain(
		"Pattern: [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)",
	);
});

test("install commands name each item once", async () => {
	const { text } = await call("get_install_command", {
		names: ["button", "theme/oled", "button"],
	});
	expect(text).toContain(
		"```sh\nnpx @lunarlabs/canvas add button theme/oled\n```",
	);
	expect(text).toContain("npm packages: react@>=19");
});

test("unknown names come back with close matches", async () => {
	for (const [tool, input, hint] of [
		["get_item", { name: "date-pick" }, "date-picker"],
		["get_install_command", { names: ["button", "dialogs-x"] }, "search"],
		["get_icon", { name: "arrow" }, "arrow-right"],
	] as const) {
		const { failed, text } = await call(tool, input);
		expect(failed, tool).toBe(true);
		expect(text, tool).toContain(hint);
	}
});

test("icons come as SVG in every style, also by alias", async () => {
	for (const { name } of data.icons)
		for (const style of iconStyles) {
			const { texts } = await call("get_icon", { name, style });
			expect(texts[0], `${style}/${name}`).toMatch(/^<svg [\s\S]+<\/svg>$/);
		}
	expect((await call("get_icon", { name: "pulse" })).text).toContain(
		"Icon activity, linear style.",
	);
});

test("a theme comes with its CSS and a contrast report", async () => {
	const { texts } = await call("generate_theme", {
		accent: "#c8431b",
		name: "ember",
		neutral: { hue: 52, strength: 0.75 },
		radiusScale: 1.5,
		density: "compact",
		variants: ["high-contrast-dark"],
	});
	const [css = "", usage, report = ""] = texts;
	expect(css).toContain('[data-theme="high-contrast-dark"]');
	expect(css).toMatch(/--cv-color-primary-600: oklch\(/);
	expect(usage).toStartWith("Save this as ember.css.");
	const rows = Array.from(
		report.matchAll(/^\| ([a-z-]+) \| (\d+) of (\d+) \|/gm),
	);
	expect(rows.map(([, name]) => name)).toEqual([
		"light",
		"dark",
		"high-contrast-dark",
	]);
	for (const [, , passing, total] of rows) expect(passing).toBe(total);
});

test("the contrast report names failing pairs and a fix", () => {
	const report = contrastReport([
		{
			...themes.light,
			colors: { ...themes.light.colors, "text-secondary": "oklch(0.8 0 0)" },
		},
	]);
	expect(report).toMatch(/- text-secondary on background over background: 1\./);
	expect(report).toMatch(/Colours that pass: \{"text-secondary":"oklch\(/);
});

test.each([
	["search", { query: "x".repeat(101) }],
	["search", { query: "button", type: "lib" }],
	["search", { query: "button", limit: 0 }],
	["search", { query: "button", path: "/etc/passwd" }],
	["get_item", {}],
	["get_item", { name: "../../package.json" }],
	["get_item", { name: "Button" }],
	["get_item", { name: "constructor" }],
	["get_install_command", { names: [] }],
	["get_install_command", { names: ["button; rm -rf ~"] }],
	["get_install_command", { names: Array(21).fill("button") }],
	["get_icon", { name: "check", style: "neon" }],
	["get_icon", { name: "../check" }],
	["generate_theme", {}],
	["generate_theme", { accent: "red" }],
	["generate_theme", { accent: "#ff000080" }],
	["generate_theme", { accent: "url(https://example.com)" }],
	["generate_theme", { accent: "#123456", name: "a{}" }],
	["generate_theme", { accent: "#123456", radiusScale: 5 }],
	["generate_theme", { accent: "#123456", format: "sass" }],
])("%s refuses %j", async (tool, input) => {
	const { failed, text } = await call(tool, input);
	expect(failed).toBe(true);
	expect(text).not.toBeEmpty();
});
