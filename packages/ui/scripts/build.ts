import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const output = (path: string) => new URL(`dist/${path}`, root);
const stylesheet = (specifier: string) =>
	Bun.file(fileURLToPath(import.meta.resolve(specifier))).text();

const layers = await stylesheet("@ui-sdk/core/layer.css");

await Promise.all([
	Bun.write(
		output("styles.css"),
		`${layers}\n${await stylesheet("@lunarlabs/canvas-css")}`,
	),
	Bun.write(
		output("styles.min.css"),
		`${layers}\n${await stylesheet("@lunarlabs/canvas-css/canvas.min.css")}`,
	),
	Bun.write(output("LICENSE"), Bun.file(new URL("../../LICENSE", root))),
]);
