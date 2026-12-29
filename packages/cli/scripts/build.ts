import { chmod, cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Glob } from "bun";
import { writeRegistry } from "../../registry/src/generate";

const root = new URL("../", import.meta.url);
const dist = fileURLToPath(new URL("dist", root));

async function licenses(inputs: string[]) {
	const folders = inputs.flatMap(
		(path) => /.*node_modules\/(?:@[^/]+\/)?[^/]+/.exec(path)?.[0] ?? [],
	);
	const texts = [...new Set(folders)].sort().map(async (folder) => {
		const [file] = new Glob("LICENSE*").scanSync(folder);
		if (!file) throw new Error(`${folder} has no license file`);
		const name = folder.split("node_modules/").pop();
		return `${name}\n\n${(await Bun.file(`${folder}/${file}`).text()).trim()}\n`;
	});
	return (await Promise.all(texts)).join("\n\n");
}

await rm(dist, { recursive: true, force: true });
const { metafile } = await Bun.build({
	entrypoints: [fileURLToPath(new URL("src/main.ts", root))],
	outdir: dist,
	naming: "canvas.js",
	target: "node",
	metafile: true,
});
if (!metafile) throw new Error("The build reported no inputs");
await chmod(`${dist}/canvas.js`, 0o755);
await writeRegistry(`${dist}/registry`);
await Bun.write(
	`${dist}/THIRD_PARTY_LICENSES`,
	await licenses(Object.keys(metafile.inputs)),
);
await cp(new URL("../../LICENSE", root), `${dist}/LICENSE`);
