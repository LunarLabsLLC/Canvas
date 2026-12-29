import { rm } from "node:fs/promises";
import { canvasCss, minify } from "./assemble";

const root = new URL("../", import.meta.url);
const output = (path: string) => new URL(`dist/${path}`, root);

await rm(output(""), { recursive: true, force: true });

const css = await canvasCss();

await Promise.all([
	Bun.write(output("canvas.css"), css),
	Bun.write(output("canvas.min.css"), minify(css)),
	Bun.write(output("LICENSE"), Bun.file(new URL("../../LICENSE", root))),
]);
