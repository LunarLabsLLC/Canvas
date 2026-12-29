import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import manifest from "../package.json";

const root = new URL("../", import.meta.url);
const workspace = await mkdtemp(join(tmpdir(), "canvas-size-"));

const weigh = (...files: Uint8Array<ArrayBuffer>[]) => {
	const total = { minified: 0, gzip: 0 };
	for (const file of files) {
		total.minified += file.length;
		total.gzip += Bun.gzipSync(file, { level: 9 }).length;
	}
	return total;
};
const scanner = new Bun.Transpiler();

async function measure(name: string, paths: string[]) {
	const entry = join(workspace, `${name}.js`);
	const uses = paths.map((path, index) => {
		const file = JSON.stringify(fileURLToPath(new URL(path, root)));
		return `import * as part${index} from ${file};\nglobalThis[${index}] = { ...part${index} };`;
	});
	await Bun.write(entry, uses.join("\n"));
	const { outputs } = await Bun.build({
		entrypoints: [entry],
		external: ["react", "react-dom", "react/jsx-runtime"],
		minify: true,
		splitting: true,
		target: "browser",
		define: { "process.env.NODE_ENV": '"production"' },
	});
	const chunks = new Map(
		await Promise.all(
			outputs.map(
				async (output) =>
					[
						basename(output.path),
						new Uint8Array(await output.arrayBuffer()),
					] as const,
			),
		),
	);
	const first = new Set([`${name}.js`]);
	for (const chunk of first)
		for (const { kind, path } of scanner.scanImports(chunks.get(chunk) ?? ""))
			if (kind === "import-statement" && chunks.has(basename(path)))
				first.add(basename(path));
	const start = [...chunks].filter(([chunk]) => first.has(chunk));
	const later = [...chunks].filter(([chunk]) => !first.has(chunk));
	return {
		entry: name,
		...weigh(...start.map(([, code]) => code)),
		later: weigh(...later.map(([, code]) => code)).gzip || undefined,
	};
}

const components = Object.entries(manifest.exports).filter(
	([name, path]) => name !== "." && path.endsWith(".js"),
);
const rows = await Promise.all(
	components.map(([name, path]) => measure(name.slice(2), [path])),
);
const everything = await measure(
	"everything",
	components.map(([, path]) => path),
);
const css = await Bun.file(new URL("dist/styles.min.css", root)).arrayBuffer();

console.table([
	...rows.sort((a, b) => a.gzip - b.gzip),
	everything,
	{ entry: "styles.min.css", ...weigh(new Uint8Array(css)) },
]);

await rm(workspace, { recursive: true });
