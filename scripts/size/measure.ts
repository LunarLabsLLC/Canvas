import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { $, Glob } from "bun";
import type { Size } from "./budget";

const scanner = new Bun.Transpiler();
const zip = (code: Uint8Array<ArrayBuffer>) =>
	Bun.gzipSync(code, { level: 9 }).length;

async function script(file: string, workspace: string) {
	const name = Bun.hash(file).toString(36);
	const entry = join(workspace, `${name}.js`);
	await Bun.write(
		entry,
		`import * as all from ${JSON.stringify(file)};\nglobalThis.all = { ...all };`,
	);
	const { outputs } = await Bun.build({
		entrypoints: [entry],
		external: ["react", "react-dom", "react/jsx-runtime"],
		minify: true,
		splitting: true,
		target: "browser",
		define: { "process.env.NODE_ENV": '"production"' },
	});
	const chunks = new Map<string, Uint8Array<ArrayBuffer>>();
	for (const output of outputs)
		chunks.set(
			basename(output.path),
			new Uint8Array(await output.arrayBuffer()),
		);
	const first = new Set([`${name}.js`]);
	for (const chunk of first)
		for (const { kind, path } of scanner.scanImports(chunks.get(chunk) ?? ""))
			if (kind === "import-statement" && chunks.has(basename(path)))
				first.add(basename(path));
	return [...chunks]
		.filter(([chunk]) => first.has(chunk))
		.reduce((sum, [, code]) => sum + zip(code), 0);
}

async function largest(pattern: string, folder: string) {
	const sizes = [...new Glob(pattern).scanSync(folder)].map(async (path) =>
		zip(await Bun.file(join(folder, path)).bytes()),
	);
	if (!sizes.length) throw new Error(`${pattern} matches no file`);
	return Math.max(...(await Promise.all(sizes)));
}

export async function measure(root: string): Promise<Size[]> {
	const workspace = await mkdtemp(join(tmpdir(), "canvas-size-"));
	const packages = [...new Glob("packages/*/package.json").scanSync(root)]
		.sort()
		.map(async (path) => {
			const folder = join(root, path, "..");
			const {
				name,
				exports = {},
				bin = {},
			} = await Bun.file(join(root, path)).json();
			const packed = await $`bun pm pack --quiet --destination ${workspace}`
				.cwd(folder)
				.text();
			const { size } = await stat(join(workspace, basename(packed.trim())));
			const files: [string, string][] = [
				...Object.entries<string>(bin),
				...Object.entries<string | { default: string }>(exports)
					.filter(([key]) => key !== "./package.json")
					.map(([key, target]): [string, string] => [
						name + key.slice(1),
						typeof target === "string" ? target : target.default,
					]),
			];
			const entries = files.map(async ([entry, file]) => ({
				package: name,
				entry,
				gzip:
					file.endsWith(".js") && !(entry in bin)
						? await script(join(folder, file), workspace)
						: await largest(file.slice(2).replace("*", "**/*"), folder),
			}));
			return [
				{ package: name, entry: "npm package", gzip: size },
				...(await Promise.all(entries)),
			];
		});
	const sizes = (await Promise.all(packages)).flat();
	await rm(workspace, { recursive: true });
	return sizes;
}
