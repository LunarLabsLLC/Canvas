import { afterAll, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Ajv from "ajv";
import { Glob } from "bun";
import origins from "../../../origins.json";
import { canvasCss } from "../../css/scripts/assemble";
import uiManifest from "../../ui/package.json";
import indexSchema from "../schema/index.json";
import itemSchema from "../schema/item.json";
import { generateItems, indexOf, writeRegistry } from "../src/generate";
import { namespace } from "../src/item";
import shadcnSchema from "./shadcn/registry-item.json";

const root = await mkdtemp(join(tmpdir(), "canvas-registry-"));
afterAll(() => rm(root, { recursive: true }));

const items = await generateItems();
const named = (name: string) => {
	const item = items.find((item) => item.name === name);
	if (!item) throw new Error(`No ${name}`);
	return item;
};

test("covers every component, style, icon set and theme", () => {
	const names = (type: string) =>
		items.filter(({ meta }) => meta.type === type).map(({ name }) => name);
	const entries = Object.keys(uiManifest.exports)
		.map((entry) => entry.slice(2))
		.filter((entry) => /^[a-z-]+$/.test(entry));
	expect(names("ui")).toEqual(entries.sort());
	const sheets = [
		...new Glob("*/*.css").scanSync(
			new URL("../../css/src/components", import.meta.url).pathname,
		),
	];
	expect(names("css")).toHaveLength(sheets.length);
	expect(names("icon")).toEqual(
		["duotone", "linear", "rounded", "sharp", "solid"].map(
			(style) => `icons/${style}`,
		),
	);
	expect(names("theme")).toHaveLength(6);
});

test("two builds write identical files", async () => {
	await Promise.all(
		["one", "two"].map((folder) => writeRegistry(join(root, folder))),
	);
	const paths = [...new Glob("**/*.json").scanSync(join(root, "one"))];
	expect(paths).toHaveLength(items.length + 2);
	for (const path of paths)
		expect(await Bun.file(join(root, "one", path)).text()).toBe(
			await Bun.file(join(root, "two", path)).text(),
		);
});

test("items match the Canvas schema and the published shadcn schema", () => {
	const canvas = new Ajv().compile(itemSchema);
	const shadcn = new Ajv({ strict: false }).compile({
		...shadcnSchema,
		$schema: "http://json-schema.org/draft-07/schema#",
	});
	for (const item of items) {
		expect(canvas(item), JSON.stringify(canvas.errors)).toBe(true);
		expect(shadcn(item), JSON.stringify(shadcn.errors)).toBe(true);
	}
	const index = new Ajv().compile(indexSchema);
	expect(index(indexOf(items)), JSON.stringify(index.errors)).toBe(true);
	expect(indexOf(items).homepage).toBe(origins.site);
	expect(JSON.stringify(indexOf(items))).not.toContain('"content"');
});

test("a component declares everything its files import", () => {
	for (const item of items) {
		const known = new Set(
			[
				item,
				...item.registryDependencies.map((name) =>
					named(name.slice(namespace.length)),
				),
			]
				.flatMap(({ files }) => files)
				.map(({ target }) => `@/${target.slice(1).replace(/\.tsx?$/, "")}`),
		);
		for (const { target, content } of item.files) {
			if (!/\.tsx?$/.test(target)) continue;
			expect(content).not.toMatch(/(from |import\(|import )"(\.|@lunarlabs)/);
			for (const [, specifier] of content.matchAll(/from "(@\/[^"]+)"/g))
				expect(known, `${item.name} imports ${specifier}`).toContain(
					specifier as string,
				);
		}
	}
	expect(named("icon-button").registryDependencies).toContain("@canvas/button");
	expect(named("button").meta.css.items).toEqual(["css/button", "css/spinner"]);
});

test("the CSS items add up to the published stylesheet", async () => {
	const rules = (css: string) =>
		css
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line && !line.startsWith("@layer") && line !== "}")
			.sort();
	const sheets = items.filter(({ meta }) => meta.type === "css");
	const parts = sheets.map(({ files }) => files[0]?.content ?? "");
	expect(rules(parts.join("\n"))).toEqual(rules(await canvasCss()));
	for (const part of parts)
		expect(part).toStartWith(
			"@layer canvas.reset, canvas.tokens, canvas.base, canvas.components;",
		);
});

test("motion primitives use local tokens and only presence needs React", () => {
	const motion = items.filter((item) => item.meta.type === "motion");
	expect(motion.length).toBeGreaterThan(0);
	for (const item of motion) {
		expect(item.dependencies).toEqual([]);
		if (item.name === "motion/presence")
			expect(item.meta.peerDependencies).toEqual({ react: ">=19" });
		else {
			expect(item.meta.frameworks).toContain("html");
			expect(item.meta.peerDependencies).toEqual({});
		}
	}
	expect(named("motion/spring").registryDependencies).toContain(
		"@canvas/lib/motion-tokens",
	);
});
