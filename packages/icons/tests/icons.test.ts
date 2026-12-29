import { beforeAll, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { names, pixels, styles } from "../scripts/catalog";

const root = resolve(import.meta.dir, "..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const slug = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

beforeAll(async () => {
	await Bun.$`bun run build`.cwd(root);
}, 60000);

test("the catalog has one metadata record per icon and a stable manifest", () => {
	expect(names.length).toBeGreaterThanOrEqual(120);
	for (const name of names) {
		const { category, tags, aliases } = JSON.parse(
			read(`src/meta/${name}.json`),
		);
		expect(name).toMatch(slug);
		expect(category).toMatch(slug);
		for (const values of [tags, aliases]) {
			expect(Array.isArray(values)).toBe(true);
			expect(values.length).toBeGreaterThan(0);
			expect(new Set(values).size).toBe(values.length);
			for (const value of values) expect(value).toMatch(slug);
		}
	}
	expect(JSON.parse(read("dist/manifest.json"))).toEqual(
		JSON.parse(read("tests/manifest.snapshot.json")),
	);
});

for (const style of styles) {
	test(`${style} source, sprite and ESM data agree`, async () => {
		const { icons } = await import("../dist/index.js");
		const files = readdirSync(resolve(root, `src/svg/${style}`)).sort();
		expect(files).toEqual(names.map((name) => `${name}.svg`).sort());
		const sprite = read(`dist/${style}.svg`);
		expect(sprite.match(/<symbol /g)).toHaveLength(names.length);
		for (const name of names) {
			const source = read(`src/svg/${style}/${name}.svg`);
			expect(source).toMatch(/<svg [^>]*viewBox="0 0 24 24"/);
			expect(source).toContain('aria-hidden="true"');
			expect(source).toContain('="currentColor"');
			expect(source).not.toMatch(
				/\s(?:fill|stroke)\s*=\s*(?!"(?:currentColor|none)")|\s(?:color|style)\s*=/,
			);
			if (style === "duotone") {
				const tint = source.match(/<path [^>]*opacity="0\.24"[^>]*>/g);
				expect(tint, name).toHaveLength(1);
				expect(tint?.[0], name).toContain('fill="currentColor"');
				expect(tint?.[0], name).toContain('stroke="none"');
			}
			expect(sprite).toContain(`<symbol id="${name}"`);
			expect(icons[name as keyof typeof icons][style]).toBe(
				read(`dist/${style}/${name}.svg`),
			);
		}
	});
}

test("all five styles have distinct silhouettes or detailing", () => {
	for (const name of names) {
		const paths = (style: string) =>
			read(`dist/${style}/${name}.svg`).match(/\sd="[^"]+"/g);
		const linear = paths("linear");
		for (const style of ["sharp", "rounded"]) {
			expect(paths(style), `${style}/${name}`).not.toEqual(linear);
		}
		const renders = styles.map((style) =>
			pixels(read(`dist/${style}/${name}.svg`), 48).toString("base64"),
		);
		expect(new Set(renders).size, name).toBe(styles.length);
	}
});

test("React supports named, decorative and labelled icons", async () => {
	const { Search } = await import("../dist/react.js");
	const hidden = renderToStaticMarkup(createElement(Search));
	expect(hidden).toContain('aria-hidden="true"');
	expect(hidden).toContain('color="currentColor"');
	expect(hidden).not.toContain("<title");
	const image = renderToStaticMarkup(
		createElement(Search, {
			size: 20,
			color: "red",
			strokeWidth: 2,
			variant: "duotone",
			rotate: 45,
			title: "Find & open",
		}),
	);
	for (const part of [
		'width="20"',
		'height="20"',
		'color="red"',
		'stroke-width="2"',
		'opacity="0.24"',
		"rotate(45 12 12)",
		'role="img"',
		"<title>Find &amp; open</title>",
	])
		expect(image).toContain(part);
	expect(image).not.toContain("aria-hidden");
});
