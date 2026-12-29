import { afterAll, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Metadata } from "../src/metadata/metadata";
import { ownersOf } from "../src/sources/css";
import { uiItems } from "../src/sources/ui";
import { validateItems } from "../src/validate";

const root = await mkdtemp(join(tmpdir(), "canvas-registry-"));
afterAll(() => rm(root, { recursive: true }));

const metadata = (...names: string[]): Record<string, Metadata> =>
	Object.fromEntries(
		names.map((name) => [
			name,
			{ title: name, description: `${name}.`, accessibility: [] },
		]),
	);

const owners = new Map([
	[".cv-panel", "panel"],
	[".cv-gap-one", "layout"],
]);
const manifest = {
	dependencies: { "@scope/tool": "1.2.3" },
	peerDependencies: { react: ">=19" },
};

let count = 0;
const items = async (
	files: Record<string, string>,
	described: Record<string, Metadata>,
) => {
	const source = join(root, String(count++));
	for (const [path, text] of Object.entries(files))
		await Bun.write(join(source, path), text);
	return uiItems(source, manifest, described, owners);
};

const panel = {
	"overlays/panel.tsx":
		'import { useTrap } from "../internal/focus/trap.js";\nimport { cx } from "../lib/props.js";\nimport { run } from "@scope/tool/run";\nexport { Handle } from "./handle.js";\nexport const Panel = () => <div className={cx("cv-panel cv-panel--lg", "cv-gap-" + run)} ref={useTrap()} />;\n',
	"overlays/handle.tsx": "export const Handle = () => <div />;\n",
	"lib/props.ts": "export const cx = String;\n",
	"internal/focus/trap.ts":
		'import { layers } from "../dismiss/layers.js";\nimport { tabbable } from "./tabbable.js";\nexport const useTrap = () => layers(tabbable);\n',
	"internal/focus/tabbable.ts": "export const tabbable = 1;\n",
	"internal/dismiss/layers.ts":
		'import type { tabbable } from "../focus/tabbable.js";\nexport const layers = (value: typeof tabbable) => value;\n',
};

test("groups internals, links dependencies and rewrites imports", async () => {
	const result = await items(panel, metadata("panel", "handle"));
	const [handle, component, dismiss, focus] = [
		"handle",
		"panel",
		"internal/dismiss",
		"internal/focus",
	].map((name) => result.find((item) => item.name === name));

	expect(component?.registryDependencies).toEqual([
		"@canvas/css/layout",
		"@canvas/css/panel",
		"@canvas/handle",
		"@canvas/internal/focus",
		"@canvas/lib/props",
	]);
	expect(component?.dependencies).toEqual(["@scope/tool@1.2.3"]);
	expect(component?.meta.peerDependencies).toEqual({ react: ">=19" });
	expect(component?.files[0]?.target).toBe("@components/canvas/panel.tsx");
	expect(component?.files[0]?.content).toContain(
		'import { useTrap } from "@/lib/canvas/focus/trap";\nimport { cx } from "@/lib/canvas/props";\nimport { run } from "@scope/tool/run";\nexport { Handle } from "@/components/canvas/handle";',
	);
	expect(handle?.registryDependencies).toEqual([]);

	expect(focus?.files.map(({ target }) => target)).toEqual([
		"@lib/canvas/focus/tabbable.ts",
		"@lib/canvas/focus/trap.ts",
	]);
	expect(focus?.registryDependencies).toEqual(["@canvas/internal/dismiss"]);
	expect(dismiss?.registryDependencies).toEqual(["@canvas/internal/focus"]);
});

test("a component without metadata, or metadata without a component, fails", async () => {
	await expect(items(panel, metadata("panel"))).rejects.toThrow(
		'Component "handle" has no metadata',
	);
	await expect(
		items(panel, metadata("panel", "handle", "drawer")),
	).rejects.toThrow('Component metadata "drawer" has no source');
});

test("broken imports, unknown classes and undeclared packages fail", async () => {
	const only = metadata("panel");
	const source = (text: string) => ({ "overlays/panel.tsx": text });
	await expect(items(source('import "./gone.js";'), only)).rejects.toThrow(
		"imports missing ./gone.js",
	);
	await expect(items(source('import "left-pad";'), only)).rejects.toThrow(
		"imports undeclared left-pad",
	);
	await expect(items(source('"cv-ghost"'), only)).rejects.toThrow(
		"uses .cv-ghost, which no style defines",
	);
	await expect(
		items(
			source('import type { palette } from "@lunarlabs/canvas-tokens";'),
			only,
		),
	).rejects.toThrow("imports palette, which lib/tokens lacks");
});

test("a class has a single owner", () => {
	const sheet = (name: string) => ({
		name,
		category: "",
		path: "",
		css: ".cv-chip {\n}\n",
	});
	expect(() => ownersOf([sheet("one"), sheet("two")])).toThrow(
		".cv-chip is defined in both one and two",
	);
});

test("unsafe paths, loose versions and missing dependencies are rejected", async () => {
	const [item] = await items(
		{ "overlays/panel.tsx": "export {};" },
		metadata("panel"),
	);
	if (!item?.files[0]) throw new Error("No item");
	const file = item.files[0];
	for (const target of [
		"@lib/../../.bashrc.ts",
		"@lib/.hidden/a.ts",
		"/etc/a.ts",
		"@lib//a.ts",
		"@lib/run.sh",
	])
		expect(() =>
			validateItems([{ ...item, files: [{ ...file, target }] }]),
		).toThrow("must match pattern");
	for (const dependency of ["--global", "left-pad", "left-pad@^1.0.0"])
		expect(() =>
			validateItems([{ ...item, dependencies: [dependency] }]),
		).toThrow("must match pattern");
	expect(() =>
		validateItems([{ ...item, registryDependencies: ["@canvas/gone"] }]),
	).toThrow("depends on missing @canvas/gone");
	expect(() => validateItems([item, item])).toThrow("is written twice");
});
