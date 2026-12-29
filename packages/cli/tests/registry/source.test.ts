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

function serve(answer: (url: URL) => Response) {
	return spyOn(globalThis, "fetch").mockImplementation((async (url: URL) =>
		answer(url)) as unknown as typeof fetch);
}

const redirect = (location: string) =>
	new Response(null, { status: 302, headers: { location } });

test("reads https and refuses everything else", async () => {
	const root = project({});
	const folder = registry(`${root}/registry`, item("a", file("a")));
	const local = ({ pathname }: URL) =>
		new Response(Bun.file(`${folder}/${pathname.split("/").pop()}`));
	const fetched = serve(local);
	expect(await names(root, "https://canvas.test/r", "a")).toEqual(["a"]);
	expect(fetched.mock.calls.map(([url]) => String(url))).toEqual([
		"https://canvas.test/r/index.json",
		"https://canvas.test/r/a.json",
	]);

	serve((url) =>
		url.host === "canvas.test"
			? redirect(`https://files.test${url.pathname}`)
			: local(url),
	);
	expect(await names(root, "https://canvas.test/r", "a")).toEqual(["a"]);

	for (const location of ["http://canvas.test/r", "ftp://canvas.test"])
		expect(() => openSource(root, location)).toThrow(
			"must be a local path, a file: URL or an https: URL",
		);
});

test("refuses an insecure step in a redirect, a loop and a huge answer", async () => {
	const root = project({});
	const read = () => names(root, "https://canvas.test/r", "a");
	const requested: string[] = [];
	serve((url) => {
		requested.push(url.protocol);
		return redirect(
			url.protocol === "https:"
				? "http://canvas.test/index.json"
				: "https://canvas.test/index.json",
		);
	});
	await expect(read()).rejects.toThrow("redirected to an insecure address");
	expect(requested).toEqual(["https:"]);

	let loops = 0;
	serve(() => {
		loops++;
		return redirect("/r/index.json");
	});
	await expect(read()).rejects.toThrow("too many redirects");
	expect(loops).toBe(6);

	let sent = 0;
	serve(
		() =>
			new Response(
				new ReadableStream({
					pull(controller) {
						sent++;
						controller.enqueue(new Uint8Array(1_000_000));
					},
				}),
			),
	);
	await expect(read()).rejects.toThrow("is over 8 MB");
	expect(sent).toBeLessThan(12);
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
