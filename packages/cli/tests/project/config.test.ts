import { expect, test } from "bun:test";
import { type Config, loadProject } from "../../src/project/config";
import { project } from "../support/project";

const config: Config = {
	version: 1,
	framework: "next",
	typescript: true,
	tailwind: null,
	packageManager: "npm",
	stylesheet: null,
	directories: { components: "components", lib: "lib" },
	aliases: null,
};

const load = (value: unknown) =>
	loadProject(project({ "canvas.json": JSON.stringify(value) }));

test("reads a valid file", () => {
	expect(load(config).config).toEqual(config);
});

test("names the file, the key and the expected value", () => {
	const { stylesheet: _, ...rest } = config;
	expect(() => load({ ...config, framework: "remix" })).toThrow(
		'canvas.json: framework must be one of "next", "astro", "vite-react", "html"',
	);
	expect(() => load({ ...config, version: 0 })).toThrow(
		"canvas.json: version must be 1",
	);
	expect(() => load(rest)).toThrow("canvas.json: stylesheet is missing");
	expect(() => load({ ...config, directories: { lib: 3 } })).toThrow(
		"canvas.json: directories.components is missing\ncanvas.json: directories.lib must be string",
	);
	expect(() => load({ ...config, theme: "dark" })).toThrow(
		"canvas.json: theme is not a known setting",
	);
});

test("explains missing and broken files", () => {
	expect(() => loadProject(project({}))).toThrow("Run canvas init first");
	expect(() => loadProject(project({ "canvas.json": "{" }))).toThrow(
		"canvas.json is not valid JSON",
	);
});
