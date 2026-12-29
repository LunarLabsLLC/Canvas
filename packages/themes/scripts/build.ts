import { rm } from "node:fs/promises";
import { systemCss, themeCss, themesCss } from "../src/export/css";
import { themes } from "../src/themes";

const root = new URL("../", import.meta.url);
const output = (path: string) => new URL(`dist/${path}`, root);

await rm(output(""), { recursive: true, force: true });

await Bun.build({
	entrypoints: [new URL("src/index.ts", root).pathname],
	outdir: output("").pathname,
	target: "browser",
	external: ["@lunarlabs/canvas-tokens"],
});

await Promise.all([
	Bun.write(output("themes.css"), themesCss()),
	Bun.write(output("system.css"), systemCss()),
	...Object.values(themes).map((theme) =>
		Bun.write(output(`${theme.name}.css`), themeCss(theme)),
	),
	Bun.write(output("LICENSE"), Bun.file(new URL("../../LICENSE", root))),
]);
