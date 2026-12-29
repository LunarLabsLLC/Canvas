import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import manifest from "../package.json";

const root = new URL("../", import.meta.url);
const workspace = await mkdtemp(join(tmpdir(), "canvas-size-"));

const weigh = (code: Uint8Array<ArrayBuffer>) => ({
	minified: code.length,
	gzip: Bun.gzipSync(code, { level: 9 }).length,
});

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
		target: "browser",
		define: { "process.env.NODE_ENV": '"production"' },
	});
	const [bundle, ...rest] = outputs;
	if (!bundle || rest.length > 0) throw new Error(`${name} is not one file`);
	return { entry: name, ...weigh(new Uint8Array(await bundle.arrayBuffer())) };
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
