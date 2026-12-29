import { chmod, cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { bundleLicenses } from "../../cli/scripts/licenses";
import type { Data } from "../src/data";
import { buildData } from "./data";

const root = new URL("../", import.meta.url);

export async function build(dist: string, data: Data) {
	await rm(dist, { recursive: true, force: true });
	const { metafile } = await Bun.build({
		entrypoints: [fileURLToPath(new URL("src/main.ts", root))],
		outdir: dist,
		naming: "canvas-mcp.js",
		target: "node",
		metafile: true,
	});
	if (!metafile) throw new Error("The build reported no inputs");
	await chmod(`${dist}/canvas-mcp.js`, 0o755);
	await Bun.write(`${dist}/data.json`, JSON.stringify(data));
	await Bun.write(
		`${dist}/THIRD_PARTY_LICENSES`,
		await bundleLicenses(Object.keys(metafile.inputs)),
	);
	await cp(new URL("../../LICENSE", root), `${dist}/LICENSE`);
}

if (import.meta.main) {
	const data = await buildData();
	await build(fileURLToPath(new URL("dist", root)), data);
	console.log(`${data.items.length} items, ${data.icons.length} icons`);
}
