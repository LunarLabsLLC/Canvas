import { extname, join } from "node:path";
import { Glob } from "bun";
import { contentTypes } from "./commands";

export type Layout = Map<string, string>;

const root = join(import.meta.dir, "../..");
const sources = {
	css: ["canvas.css", "canvas.min.css"],
	icons: ["*.svg", "*/*.svg", "manifest.json"],
	themes: ["*.css"],
	tokens: ["tokens.css", "canvas.tokens.json"],
};

const digest = (content: string) =>
	`sha384-${new Bun.CryptoHasher("sha384").update(content).digest("base64")}`;

export const integrityOf = (files: Layout) =>
	Object.fromEntries(
		[...files].map(([path, content]) => [path, digest(content)]),
	);

export async function readLayout(): Promise<Layout> {
	const files: Layout = new Map();
	const add = async (path: string, source: string) =>
		files.set(path, await Bun.file(join(root, source)).text());
	await add("LICENSE.txt", "LICENSE");
	for (const [name, patterns] of Object.entries(sources)) {
		const folder = `packages/${name}/dist`;
		for (const path of patterns.flatMap((pattern) => [
			...new Glob(pattern).scanSync(join(root, folder)),
		]))
			await add(`${name}/${path}`, `${folder}/${path}`);
	}
	files.set(
		"integrity.json",
		`${JSON.stringify(integrityOf(files), null, "\t")}\n`,
	);
	return files;
}

interface Icon {
	name: string;
	styles: string[];
}

export function problemsIn(files: Layout): string[] {
	const problems: string[] = [];
	const icons: Icon[] = JSON.parse(files.get("icons/manifest.json") ?? "[]");
	if (icons.length === 0) problems.push("icons/manifest.json lists no icons");
	for (const path of new Set([
		"LICENSE.txt",
		"css/canvas.css",
		"css/canvas.min.css",
		"themes/themes.css",
		"tokens/tokens.css",
		...icons.flatMap(({ name, styles }) =>
			styles.flatMap((style) => [
				`icons/${style}.svg`,
				`icons/${style}/${name}.svg`,
			]),
		),
	]))
		if (!files.has(path)) problems.push(`${path} is missing`);

	const { "integrity.json": integrity = "{}", ...rest } =
		Object.fromEntries(files);
	if (
		!Bun.deepEquals(
			JSON.parse(integrity),
			integrityOf(new Map(Object.entries(rest))),
		)
	)
		problems.push("integrity.json does not match the files");

	for (const [path, content] of files) {
		const extension = extname(path);
		if (!/^[\w-]+(\.[\w-]+)*(\/[\w-]+(\.[\w-]+)*)*$/.test(path))
			problems.push(`${path} is not a plain path`);
		if (!(extension in contentTypes))
			problems.push(`${path} has no content type`);
		if (extension === ".css" && /@import|url\((?!["']?data:)/.test(content))
			problems.push(`${path} loads another file`);
		if (extension === ".svg" && !/^<svg [^>]*xmlns=/.test(content))
			problems.push(`${path} does not open on its own`);
		if (extension === ".svg" && /<script|\son\w+=|href="(?!#)/.test(content))
			problems.push(`${path} has a script or an outside reference`);
	}
	return problems;
}
