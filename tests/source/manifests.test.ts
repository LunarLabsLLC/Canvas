import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Glob } from "bun";

const root = join(import.meta.dir, "../..");
const packages = await Promise.all(
	[...new Glob("packages/*/package.json").scanSync(root)]
		.sort()
		.map(async (path) => ({
			folder: path.split("/")[1] ?? "",
			manifest: await Bun.file(join(root, path)).json(),
		})),
);

describe.each(packages)("packages/$folder", ({ folder, manifest }) => {
	test("has the metadata npm shows and checks", () => {
		expect(manifest).toMatchObject({
			name:
				folder === "cli" ? "@lunarlabs/canvas" : `@lunarlabs/canvas-${folder}`,
			version: "0.0.0",
			license: "SEE LICENSE IN dist/LICENSE",
			repository: {
				type: "git",
				url: "git+https://github.com/LunarLabsLLC/Canvas.git",
				directory: `packages/${folder}`,
			},
			type: "module",
			publishConfig: { access: "public", provenance: true },
		});
		expect(manifest.private).toBeUndefined();
		expect(manifest.description).toEndWith(".");
		expect(existsSync(join(root, "packages", folder, "README.md"))).toBe(true);
	});

	test("lists what it ships and what has side effects", () => {
		expect(
			manifest.files.includes("dist") ||
				manifest.files.includes("dist/LICENSE"),
		).toBe(true);
		expect(manifest.exports["./package.json"]).toBe("./package.json");
		expect(manifest.sideEffects).toBeDefined();
	});

	test("depends on Canvas packages of its own version", () => {
		for (const [name, range] of Object.entries({
			...manifest.dependencies,
			...manifest.peerDependencies,
		}))
			if (name.startsWith("@lunarlabs/")) expect(range).toBe("workspace:*");
	});
});
