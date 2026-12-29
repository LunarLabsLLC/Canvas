import { chmod, cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "bun";
import { writeRegistry } from "../../registry/src/generate";
import { bundleLicenses } from "./licenses";

const root = new URL("../", import.meta.url);
const dist = fileURLToPath(new URL("dist", root));

await rm(dist, { recursive: true, force: true });
const { metafile } = await build({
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
	await bundleLicenses(Object.keys(metafile.inputs)),
);
await cp(new URL("../../LICENSE", root), `${dist}/LICENSE`);
