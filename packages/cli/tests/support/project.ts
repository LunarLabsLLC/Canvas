import {
	chmodSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { writeRegistry } from "../../../registry/src/generate";
import type { RegistryItem } from "../../../registry/src/item";

export type Files = Record<string, string>;

const root = mkdtempSync(join(tmpdir(), "canvas-cli-"));
process.on("exit", () => rmSync(root, { recursive: true, force: true }));

const entry = new URL("../../src/main.ts", import.meta.url).pathname;
const managers = join(root, "bin");
const calls = join(root, "calls");
let count = 0;

export function writeFiles(folder: string, files: Files) {
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(folder, path)), { recursive: true });
		writeFileSync(join(folder, path), text);
	}
	return folder;
}

export const project = (files: Files) =>
	writeFiles(join(root, `project-${count++}`), { ".git/HEAD": "", ...files });

export const read = (folder: string, path: string) =>
	Bun.file(join(folder, path)).text();

writeFiles(
	managers,
	Object.fromEntries(
		["bun", "pnpm", "yarn", "npm"].map((name) => [
			name,
			`#!/bin/sh\necho "${name} $*" >> "${calls}"\n`,
		]),
	),
);
for (const name of ["bun", "pnpm", "yarn", "npm"])
	chmodSync(join(managers, name), 0o755);

const environment = {
	...process.env,
	PATH: `${managers}:${process.env.PATH}`,
	NO_COLOR: "1",
};

export async function canvas(folder: string, ...args: string[]) {
	writeFileSync(calls, "");
	const child = Bun.spawn([process.execPath, entry, ...args], {
		cwd: folder,
		env: environment,
		stdin: "ignore",
		stdout: "pipe",
		stderr: "pipe",
	});
	const [out, error, code] = await Promise.all([
		new Response(child.stdout).text(),
		new Response(child.stderr).text(),
		child.exited,
	]);
	const installed = (await Bun.file(calls).text()).trim();
	return { out, error, code, installed };
}

export async function canvasInTerminal(
	folder: string,
	answers: string[],
	...args: string[]
) {
	let screen = "";
	let unanswered = "";
	const pending = [...answers];
	const child = Bun.spawn([process.execPath, entry, ...args], {
		cwd: folder,
		env: environment,
		terminal: {
			cols: 200,
			rows: 50,
			data(terminal, data) {
				const text = new TextDecoder().decode(data);
				screen += text;
				unanswered += text;
				if (/\? (\[Y\/n\] )?$/.test(stripVTControlCharacters(unanswered))) {
					unanswered = "";
					const answer = pending.shift();
					if (answer !== undefined) terminal.write(`${answer}\r`);
				}
			},
		},
	});
	const code = await child.exited;
	return { screen, code };
}

export const canvasRegistry = join(root, "registry");
await writeRegistry(canvasRegistry);

export function item(
	name: string,
	files: Files,
	dependencies: string[] = [],
	rest: Partial<RegistryItem> = {},
): RegistryItem {
	return {
		name,
		type: "registry:ui",
		title: name,
		description: `The ${name}.`,
		categories: ["test"],
		dependencies: [],
		registryDependencies: dependencies.map((name) => `@canvas/${name}`),
		files: Object.entries(files).map(([target, content]) => ({
			path: target,
			type: "registry:ui",
			target,
			content,
		})),
		meta: {
			type: "ui",
			version: "1.0.0",
			frameworks: ["next", "astro", "vite-react", "html"],
			accessibility: [],
			css: { items: [], tokens: [] },
			peerDependencies: {},
		},
		...rest,
	};
}

export function registry(folder: string, ...items: RegistryItem[]) {
	const files = Object.fromEntries(
		items.map((item) => [`${item.name}.json`, JSON.stringify(item)]),
	);
	writeFiles(folder, {
		...files,
		"index.json": JSON.stringify({ name: "test", homepage: "test", items }),
	});
	return folder;
}
