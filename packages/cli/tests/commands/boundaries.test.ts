import { beforeEach, expect, test } from "bun:test";
import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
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

const card = "export const card = 1;\n";
const base = item("css/base", {
	"@components/canvas/styles/base.css": "a {\n}\n",
});
let root: string;
let outside: string;

const publish = (content = card) =>
	registry(
		`${root}/registry`,
		item("card", { "@components/canvas/card.tsx": content }),
		item("tone", { "@lib/canvas/tone.ts": "export {};\n" }),
		base,
	);

beforeEach(async () => {
	outside = project({ "keep.css": "keep\n" });
	root = project(vite);
	publish();
	await canvas(root, "init", "--yes", "--registry", "registry");
});

const configure = async (changes: object) => {
	const config = JSON.parse(await read(root, "canvas.json"));
	writeFiles(root, {
		"canvas.json": JSON.stringify({ ...config, ...changes }),
	});
};

async function expectRefusal(...args: string[]) {
	const { code, error } = await canvas(root, ...args);
	expect(error).toContain("is outside the project");
	expect(code).toBe(1);
	expect(existsSync(join(root, "src/lib"))).toBe(false);
}

test("a linked folder cannot carry files out of the project", async () => {
	mkdirSync(join(root, "src/components/canvas"), { recursive: true });
	symlinkSync(outside, join(root, "src/components/canvas/cards"));
	registry(
		`${root}/registry`,
		item("card", { "@components/canvas/cards/card.tsx": card }),
		base,
	);
	await expectRefusal("add", "card");
	expect(existsSync(join(outside, "card.jsx"))).toBe(false);
});

test("a linked file cannot be written through, even when its target is missing", async () => {
	symlinkSync(
		join(outside, "new.jsx"),
		join(root, "src/components/canvas/card.jsx"),
	);
	await expectRefusal("add", "card");
	expect(existsSync(join(outside, "new.jsx"))).toBe(false);
});

test("the version written beside a file does not follow a link", async () => {
	expect((await canvas(root, "add", "card")).code).toBe(0);
	publish("export const card = 2;\n");
	const path = "src/components/canvas/card.jsx";
	writeFiles(root, { [path]: "mine\n" });
	symlinkSync(join(outside, "keep.css"), join(root, `${path}.new`));
	const { code, screen } = await canvasInTerminal(root, ["w"], "update");
	expect(screen).toContain("is outside the project");
	expect(code).toBe(1);
	expect(await read(outside, "keep.css")).toBe("keep\n");
});

test("canvas.json cannot point the stylesheet or the styles outside", async () => {
	const away = "../../outside";
	await configure({ stylesheet: `../${outside.split("/").pop()}/keep.css` });
	await expectRefusal("add", "tone");
	expect(await read(outside, "keep.css")).toBe("keep\n");

	await configure({
		stylesheet: null,
		directories: { components: away, lib: "src/lib" },
	});
	await expectRefusal("add", "tone");
	expect(existsSync(join(root, away))).toBe(false);
});

test("settings and the lockfile are not written through links", async () => {
	const fresh = project(vite);
	symlinkSync(join(outside, "settings.json"), join(fresh, "canvas.json"));
	const init = await canvas(fresh, "init", "--yes");
	expect(init.error).toContain("is outside the project");
	expect(existsSync(join(outside, "settings.json"))).toBe(false);

	const linked = project({
		...vite,
		"canvas.json": await read(root, "canvas.json"),
	});
	symlinkSync(join(outside, "lock.json"), join(linked, "canvas.lock.json"));
	const add = await canvas(
		linked,
		"add",
		"card",
		"--registry",
		`${root}/registry`,
	);
	expect(add.error).toContain("is outside the project");
	expect(existsSync(join(outside, "lock.json"))).toBe(false);
});

test("links that stay in the project work, also from a linked project folder", async () => {
	mkdirSync(join(root, "shared"));
	symlinkSync("../shared", join(root, "src/lib"));
	const link = join(outside, "project");
	symlinkSync(root, link);
	expect((await canvas(link, "add", "tone")).error).toBe("");
	expect(await read(root, "shared/canvas/tone.js")).toBe("export {};\n");
});
