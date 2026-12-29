import { beforeEach, expect, test } from "bun:test";
import { existsSync, rmSync } from "node:fs";
import type { RegistryItem } from "../../../registry/src/item";
import { applyPlan } from "../../src/install/apply";
import { planInstall } from "../../src/install/plan";
import { loadProject } from "../../src/project/config";
import { hash } from "../../src/project/lock";
import { vite } from "../support/fixtures";
import {
	canvas,
	canvasInTerminal,
	item,
	project,
	read,
	registry,
	writeFiles,
} from "../support/project";

const path = "src/components/canvas/card.jsx";
const helper = "src/lib/canvas/tone.js";
const v1 = "export const card = 1;\n";
const v2 = "export const card = 2;\n";
const mine = "export const card = 1;\nexport const mine = true;\n";

const card = (content: string, ...more: RegistryItem[]) => [
	item("card", { "@components/canvas/card.tsx": content }, ["tone"], {
		meta: {
			...item("card", {}).meta,
			version: content === v1 ? "1.0.0" : "2.0.0",
		},
	}),
	item("tone", { "@lib/canvas/tone.ts": 'export const tone = "calm";\n' }),
	item("css/base", { "@components/canvas/styles/base.css": "a {\n}\n" }),
	...more,
];

let root: string;
const publish = (...items: RegistryItem[]) =>
	registry(`${root}/registry`, ...items);
const lock = async () =>
	JSON.parse(await read(root, "canvas.lock.json")).items.card;

beforeEach(async () => {
	root = project(vite);
	publish(...card(v1));
	await canvas(root, "init", "--yes", "--registry", "registry");
	expect((await canvas(root, "add", "card")).code).toBe(0);
	expect(await lock()).toEqual({
		version: "1.0.0",
		files: { [path]: hash(v1) },
	});
	publish(...card(v2));
});

test("an unmodified file updates cleanly", async () => {
	const { code, out } = await canvas(root, "update", "card");
	expect(code).toBe(0);
	expect(out).toContain(`Update\n  ${path}`);
	expect(await read(root, path)).toBe(v2);
	expect(await lock()).toEqual({
		version: "2.0.0",
		files: { [path]: hash(v2) },
	});
	expect((await canvas(root, "update")).out).toContain(
		"3 files are up to date",
	);
});

test("Windows line endings do not count as a change", async () => {
	writeFiles(root, { [path]: v1.replaceAll("\n", "\r\n") });
	expect((await canvas(root, "update", "card")).code).toBe(0);
	expect(await read(root, path)).toBe(v2);
});

test("a modified file stops the update, shows a diff and stays", async () => {
	writeFiles(root, { [path]: mine });
	const before = await read(root, "canvas.lock.json");
	for (const args of [["update", "card"], ["update"], ["add", "card"]]) {
		const { code, out, error } = await canvas(root, ...args);
		expect(code).toBe(1);
		expect(out).toContain(
			"-export const mine = true;\n+export const card = 2;",
		);
		expect(error).toContain("pass --force to replace them");
	}
	expect(await read(root, path)).toBe(mine);
	expect(await read(root, "canvas.lock.json")).toBe(before);
});

test("--dry-run shows the conflict and writes nothing", async () => {
	writeFiles(root, { [path]: mine });
	const { code, out } = await canvas(root, "update", "--dry-run", "--force");
	expect(code).toBe(0);
	expect(out).toContain("Dry run. Nothing was written.");
	expect(await read(root, path)).toBe(mine);
});

test("--force replaces a modified file", async () => {
	writeFiles(root, { [path]: mine });
	expect((await canvas(root, "update", "card", "--force")).code).toBe(0);
	expect(await read(root, path)).toBe(v2);
});

test("a prompt keeps, replaces or writes beside", async () => {
	writeFiles(root, { [path]: mine });
	const kept = await canvasInTerminal(root, ["what", "k"], "update", "card");
	expect(kept.code).toBe(0);
	expect(await read(root, path)).toBe(mine);
	expect((await lock()).files[path]).toBe(hash(v1));

	await canvasInTerminal(root, ["w"], "update", "card");
	expect(await read(root, path)).toBe(mine);
	expect(await read(root, `${path}.new`)).toBe(v2);
	const settled = await canvas(root, "update", "card");
	expect(settled.code).toBe(0);
	expect(settled.out).toContain(`Keep your changes\n  ${path}`);

	publish(...card("export const card = 3;\n"));
	await canvasInTerminal(root, ["r"], "update", "card");
	expect(await read(root, path)).toBe("export const card = 3;\n");
});

test("local changes stay quiet while the registry has nothing new", async () => {
	publish(...card(v1));
	writeFiles(root, { [path]: mine });
	expect((await canvas(root, "update")).code).toBe(0);
	expect(await read(root, path)).toBe(mine);
});

test("a deleted file stays deleted until add or --force", async () => {
	rmSync(`${root}/${path}`);
	const { out } = await canvas(root, "update", "card");
	expect(out).toContain("Leave deleted, --force restores them");
	expect(existsSync(`${root}/${path}`)).toBe(false);
	await canvas(root, "update", "card", "--force");
	expect(await read(root, path)).toBe(v2);
	rmSync(`${root}/${path}`);
	await canvas(root, "add", "card");
	expect(await read(root, path)).toBe(v2);
});

test("a file renamed in the registry moves unless it was modified", async () => {
	const renamed = "src/components/canvas/panel.jsx";
	const [, ...rest] = card(v2);
	publish(item("card", { "@components/canvas/panel.tsx": v2 }), ...rest);
	writeFiles(root, { [path]: mine });
	const kept = await canvas(root, "update", "card");
	expect(kept.out).toContain("Keep your changes, no longer in the registry");
	expect(await read(root, path)).toBe(mine);
	expect(await read(root, renamed)).toBe(v2);
	expect((await lock()).files).toEqual({ [renamed]: hash(v2) });

	publish(...card(v2));
	rmSync(`${root}/${path}`);
	await canvas(root, "update", "card");
	expect(existsSync(`${root}/${renamed}`)).toBe(false);
	expect(await read(root, path)).toBe(v2);
});

test("a file that moves to another item updates without a conflict", async () => {
	const [, ...rest] = card(v2);
	publish(
		item("card", { "@components/canvas/panel.tsx": v2 }, ["face"]),
		item("face", { "@components/canvas/card.tsx": v2 }),
		...rest,
	);
	expect((await canvas(root, "update", "card")).code).toBe(0);
	expect(await read(root, path)).toBe(v2);
	expect(Object.keys((await lock()).files)).toEqual([
		"src/components/canvas/panel.jsx",
	]);
});

test("a file that moved to an item updated earlier is not removed", async () => {
	const [, , ...rest] = card(v1);
	publish(
		item("card", { "@components/canvas/panel.tsx": v2 }),
		item("tone", { "@components/canvas/card.tsx": v1 }),
		...rest,
	);
	expect((await canvas(root, "update", "tone")).code).toBe(0);
	expect((await canvas(root, "update", "card")).code).toBe(0);
	expect(await read(root, path)).toBe(v1);
});

test("edits made while the command waits are never replaced", async () => {
	const loaded = loadProject(root);
	const sheet = "src/index.css";
	const plan = await planInstall(loaded, ["card"]);
	writeFiles(root, { [path]: mine });
	await expect(applyPlan(loaded, plan)).rejects.toThrow(
		`${path} changed while this command was running`,
	);
	expect(await read(root, path)).toBe(mine);

	writeFiles(root, { [path]: v1, [sheet]: "a {\n}\n" });
	const linking = await planInstall(loaded, ["card"]);
	writeFiles(root, { [sheet]: "b {\n}\n" });
	await applyPlan(loaded, linking);
	expect(await read(root, sheet)).toEndWith("b {\n}\n");
});

test("a lockfile cannot remove files outside the project", async () => {
	const outside = `../outside-${hash(root).slice(0, 8)}.txt`;
	writeFiles(root, { [outside]: "keep me\n" });
	const locked = JSON.parse(await read(root, "canvas.lock.json"));
	locked.items.card.files[outside] = hash("keep me\n");
	writeFiles(root, { "canvas.lock.json": JSON.stringify(locked) });
	expect((await canvas(root, "update", "card")).code).toBe(0);
	expect(await read(root, outside)).toBe("keep me\n");
});

test("an item that left the registry stays in place", async () => {
	publish(...card(v1).slice(1));
	const { code, out } = await canvas(root, "update");
	expect(code).toBe(0);
	expect(out).toContain("card is no longer in the registry");
	expect(await read(root, path)).toBe(v1);
	expect(await read(root, helper)).toContain("calm");
	expect((await canvas(root, "update", "ghost")).error).toContain(
		"ghost is not installed",
	);
});

test("diff compares the local file with the registry", async () => {
	expect((await canvas(root, "diff", "card")).out).toContain(
		"-export const card = 1;\n+export const card = 2;",
	);
	expect((await canvas(root, "diff", "tone")).out).toBe(
		"tone matches the registry.\n",
	);
	expect((await canvas(root, "diff", "ghost")).error).toContain(
		"not installed",
	);
});

test("registry text cannot hide in a diff or forge a line of output", async () => {
	const control = String.fromCharCode(27);
	const reversed = String.fromCodePoint(0x202e);
	publish(...card(`${v2}run("${control}[2K${control}[1A${reversed}");\n`));
	const { out } = await canvas(root, "diff", "card");
	expect(out).toContain('+run("\\u{1b}[2K\\u{1b}[1A\\u{202e}");');
	expect(out).not.toContain(control);

	for (const description of [
		"Fine.\nDone.",
		`Fine.${control}[8m`,
		"x".repeat(301),
	]) {
		publish({ ...item("card", {}), description });
		const { code, error } = await canvas(root, "list");
		expect(code).toBe(1);
		expect(error).toContain("is not a Canvas registry");
	}

	writeFiles(root, { "registry/index.json": `${control}[2J{}` });
	expect((await canvas(root, "list")).error).not.toContain(control);
});
