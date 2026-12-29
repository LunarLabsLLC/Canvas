import { expect, test } from "bun:test";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as themeTools from "@lunarlabs/canvas-themes";
import { $, Glob } from "bun";
import { skills } from "../../../apps/website/src/lib/ai";
import root from "../../../package.json";
import { cssSource } from "../../registry/src/sources/css";
import { itemTypes } from "../src/data";
import { connect, data } from "./support";

const folder = fileURLToPath(new URL("../../../", import.meta.url));
const file = join(folder, "skills/canvas/SKILL.md");
const skill = await Bun.file(file).text();
const [, header = "", body = ""] =
	/^---\n\s*([\s\S]+?)\n---\n([\s\S]+)$/.exec(skill) ?? [];
const blocks = [...body.matchAll(/^```\w+\n([\s\S]+?)^```$/gm)]
	.map(([, code]) => code)
	.join("");
const spans = [
	...new Set(
		[
			...body
				.replace(/^```[\s\S]+?^```$/gm, "")
				.matchAll(/(`+)([^\n]+?)\1(?!`)/g),
		].map(([, , span = ""]) => span),
	),
];

const cli =
	/^(canvas|node \/path\/to\/Canvas\/packages\/cli\/dist\/canvas\.js)(?= |$)/;
const items = new Set(data.items.map(({ name }) => name));
const parts = new Set(data.items.flatMap(({ keywords }) => keywords));
const { owners } = await cssSource(join(folder, "packages/"));
const packages = await Promise.all(
	[...new Glob("packages/*/package.json").scanSync(folder)].map(
		async (path) => (await Bun.file(join(folder, path)).json()).name,
	),
);
const tools = JSON.stringify((await (await connect()).listTools()).tools);

const help = Object.fromEntries(
	await Promise.all(
		["init", "add", "list", "search", "diff", "update", "doctor"].map(
			async (command) => [
				command,
				await $`bun packages/cli/src/main.ts ${command} --help`
					.cwd(folder)
					.text(),
			],
		),
	),
) as Record<string, string>;

function runs(line: string) {
	const [command = "", ...rest] = line.replace(cli, "").trim().split(" ");
	if (command === "") return true;
	const text = help[command];
	if (!text) return false;
	const options = rest.filter((word) => word.startsWith("-"));
	const words = rest.filter((word) => !word.startsWith("-"));
	if (!options.every((option) => text.includes(`  ${option} `))) return false;
	if (options.includes("--type"))
		return itemTypes.some((type) => type === words[0]);
	return command === "search" || words.every((word) => items.has(word));
}

const others = new Set([
	"canvas.json",
	"canvas.lock.json",
	"/llms.txt",
	"/docs/tokens.md",
	"data-theme",
	"data-density",
	"aria-label",
	"margin-inline-start",
	"prefers-reduced-motion: reduce",
	"<button>",
]);

function exists(span: string) {
	if (cli.test(span)) return runs(span);
	if (span.startsWith("--cv-")) return owners.has(span);
	if (span.startsWith("--"))
		return Object.values(help).some((text) => text.includes(`  ${span} `));
	if (span.startsWith("cv-")) return owners.has(`.${span}`);
	if (span.startsWith("@lunarlabs/")) return packages.includes(span);
	if (span.startsWith("@/components/canvas/")) return items.has(basename(span));
	if (span.startsWith("render={"))
		return [...span.matchAll(/<(\w+)/g)].every(([, name = ""]) =>
			parts.has(name),
		);
	return (
		others.has(span) ||
		items.has(span) ||
		parts.has(span) ||
		span in themeTools ||
		span.replace(/\.md$/, "/") in data.pages ||
		tools.includes(`"${span}"`)
	);
}

test("the folder and header follow the skill format", () => {
	const fields = Object.fromEntries(
		header.split("\n").map((line) => line.split(/: (.*)/)),
	);
	expect(Object.keys(fields)).toEqual(["name", "description"]);
	expect(fields.name).toBe(basename(dirname(file)));
	expect(fields.description.length).toBeLessThanOrEqual(1024);
	expect(fields.description).not.toMatch(/: |[<>]/);
});

test("every command, package, item, class and token in the text exists", () => {
	expect(spans.length).toBeGreaterThan(60);
	expect(spans.filter((span) => !exists(span))).toEqual([]);
});

test("every command and token in the code blocks exists", () => {
	const lines = blocks.match(/^(bun|node|canvas) .+$/gm) ?? [];
	expect(lines).toHaveLength(3);
	for (const line of lines)
		if (!line.startsWith("bun install"))
			expect(
				runs(line) || line.replace("bun run ", "") in root.scripts,
				line,
			).toBe(true);
	const variables = blocks.match(/--cv-[\w-]+/g) ?? [];
	expect(variables).not.toBeEmpty();
	expect(variables.filter((name) => !owners.has(name))).toEqual([]);
});

test("the setup in the docs copies this skill", () => {
	for (const { code } of skills)
		expect(code).toContain(
			`cp -r ${dirname(file).replace(folder, "/path/to/Canvas/")} `,
		);
});

test.each([
	"canvas install button",
	"canvas add buton",
	"canvas doctor --fix",
	"canvas list --type widget",
	"@lunarlabs/canvas-forms",
	"--cv-color-brand",
	"--watch",
	"cv-buton",
	"/docs/react/modal.md",
	"get_token",
	"DialogHeading",
])("%s is reported as missing", (span) => {
	expect(exists(span)).toBe(false);
});
