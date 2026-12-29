import { afterEach, expect, spyOn, test } from "bun:test";
import { pathToFileURL } from "node:url";
import { openSource, resolveItems } from "../../src/registry/source";
import { item, project, registry, writeFiles } from "../support/project";

const names = async (root: string, location: string, ...wanted: string[]) =>
	(await resolveItems(openSource(root, location), wanted)).map(
		({ name }) => name,
	);

const file = (name: string) => ({ [`@lib/${name}.ts`]: `export {};\n` });

afterEach(() => {
	spyOn(globalThis, "fetch").mockRestore();
});

test("follows dependencies once, also in a cycle", async () => {
	const root = project({});
	registry(
		`${root}/registry`,
		item("dialog", file("dialog"), ["focus", "layers"]),
		item("focus", file("focus"), ["layers"]),
		item("layers", file("layers"), ["focus"]),
		item("unused", file("unused")),
	);
	expect(await names(root, "./registry", "dialog", "focus")).toEqual([
		"dialog",
		"focus",
		"layers",
	]);
});

test("reads relative paths, absolute paths and file URLs", async () => {
	const root = project({});
	const folder = registry(`${root}/my registry`, item("a", file("a")));
	for (const location of [
		"my registry",
		"./my registry/",
		folder,
		pathToFileURL(folder).href,
	])
		expect(await names(root, location, "a")).toEqual(["a"]);
});

test("reads https and refuses everything else", async () => {
	const root = project({});
	const folder = registry(`${root}/registry`, item("a", file("a")));
	let landing = "https:";
	const fetched = spyOn(globalThis, "fetch").mockImplementation((async (
		url: URL,
	) => {
		const local = Bun.file(`${folder}/${url.pathname.split("/").pop()}`);
		const response = new Response(local);
		Object.defineProperty(response, "url", {
			value: url.href.replace("https:", landing),
		});
		return response;
	}) as unknown as typeof fetch);

	expect(await names(root, "https://canvas.test/r", "a")).toEqual(["a"]);
	expect(fetched.mock.calls.map(([url]) => String(url))).toEqual([
		"https://canvas.test/r/index.json",
		"https://canvas.test/r/a.json",
	]);

	landing = "http:";
	await expect(names(root, "https://canvas.test/r", "a")).rejects.toThrow(
		"redirected to an insecure address",
	);
	for (const location of ["http://canvas.test/r", "ftp://canvas.test"])
		expect(() => openSource(root, location)).toThrow(
			"must be a local path, a file: URL or an https: URL",
		);
});

test("rejects unknown names and items that break the schema", async () => {
	const root = project({});
	const folder = registry(`${root}/registry`, item("a", file("a")));
	await expect(names(root, folder, "../a")).rejects.toThrow(
		"No item named ../a",
	);
	const unsafe = item("a", { "@lib/../../a.ts": "export {};\n" });
	writeFiles(folder, { "a.json": JSON.stringify(unsafe) });
	await expect(names(root, folder, "a")).rejects.toThrow("is not a valid item");
	writeFiles(folder, {
		"a.json": JSON.stringify(
			item("a", file("a"), [], { dependencies: ["--registry=evil"] }),
		),
	});
	await expect(names(root, folder, "a")).rejects.toThrow("is not a valid item");
});
