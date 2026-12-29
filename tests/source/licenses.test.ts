import { afterAll, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Glob } from "bun";
import { bundleLicenses } from "../../packages/cli/scripts/licenses";

const allowed = [
	"0BSD",
	"Apache-2.0",
	"BSD-2-Clause",
	"BSD-3-Clause",
	"BlueOak-1.0.0",
	"CC0-1.0",
	"ISC",
	"MIT",
	"OFL-1.1",
	"Python-2.0",
];
const buildOnly = [
	/^axe-core MPL-2\.0$/,
	/^lightningcss(-[\w-]+)? MPL-2\.0$/,
	/^@resvg\/resvg-js(-[\w-]+)? MPL-2\.0$/,
	/^@img\/sharp-[\w-]+ (Apache-2\.0 AND )?LGPL-3\.0-or-later( AND MIT)?$/,
];
const store = join(import.meta.dir, "../../node_modules/.bun");
const installed = new Map<string, string>();
for (const folder of ["*", "@*/*"])
	for (const path of new Glob(`*/node_modules/${folder}/package.json`).scanSync(
		{ cwd: store, dot: true },
	)) {
		const { name, license } = await Bun.file(join(store, path)).json();
		installed.set(name, license ?? "none");
	}

const accepts = (name: string, license: string) =>
	buildOnly.some((rule) => rule.test(`${name} ${license}`)) ||
	license
		.replace(/^\((.*)\)$/, "$1")
		.split(" OR ")
		.some((choice) =>
			choice.split(" AND ").every((id) => allowed.includes(id)),
		);

test("every dependency has a license we can use", () => {
	expect(installed.size).toBeGreaterThan(400);
	expect(
		[...installed].filter(([name, license]) => !accepts(name, license)),
	).toEqual([]);
});

test("a copyleft package is refused unless it is a named build tool", () => {
	expect(accepts("left-pad", "GPL-3.0-only")).toBe(false);
	expect(accepts("left-pad", "MIT AND GPL-3.0-only")).toBe(false);
	expect(accepts("left-pad", "MPL-2.0")).toBe(false);
	expect(accepts("left-pad", "none")).toBe(false);
	expect(accepts("left-pad", "(MIT OR GPL-3.0-only)")).toBe(true);
});

describe("bundled licenses", async () => {
	const work = await mkdtemp(join(tmpdir(), "canvas-licenses-"));
	afterAll(() => rm(work, { recursive: true }));
	const install = async (name: string, file: string, text: string) => {
		const folder = join(work, "node_modules", name);
		await mkdir(folder, { recursive: true });
		await Bun.write(join(folder, file), text);
		return join(folder, "index.js");
	};

	test("lists each package once with its text", async () => {
		const one = await install("one", "license", "MIT License");
		const two = await install("@scope/two", "LICENSE.md", "ISC License");
		expect(bundleLicenses([one, "src/own.ts", two, one])).toBe(
			"@scope/two\n\nISC License\n\n\none\n\nMIT License\n",
		);
	});

	test("stops the build for copyleft or missing texts", async () => {
		const copyleft = await install(
			"copyleft",
			"LICENSE",
			"GNU LESSER GENERAL PUBLIC LICENSE",
		);
		const missing = await install("missing", "README.md", "");
		expect(() => bundleLicenses([copyleft])).toThrow("copyleft");
		expect(() => bundleLicenses([missing])).toThrow("has no license file");
	});
});
