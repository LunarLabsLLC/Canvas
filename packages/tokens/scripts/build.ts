import { rm } from "node:fs/promises";
import { tokensCss } from "../src/emit/css";
import { tailwindThemeCss } from "../src/emit/tailwind";
import { tokensStudio } from "../src/emit/tokens-studio";
import { designTokens } from "../src/emit/tree";

const root = new URL("../", import.meta.url);
const output = (path: string) => new URL(`dist/${path}`, root);
const json = (value: unknown) => `${JSON.stringify(value, null, "\t")}\n`;

await rm(output(""), { recursive: true, force: true });

await Bun.build({
	entrypoints: ["index", "tailwind-preset", "color/math"].map(
		(name) => new URL(`src/${name}.ts`, root).pathname,
	),
	outdir: output("").pathname,
	target: "browser",
	splitting: true,
});

await Promise.all([
	Bun.write(output("tokens.css"), tokensCss()),
	Bun.write(output("tailwind.css"), tailwindThemeCss()),
	Bun.write(output("canvas.tokens.json"), json(designTokens)),
	Bun.write(output("tokens-studio.json"), json(tokensStudio())),
	Bun.write(output("LICENSE"), Bun.file(new URL("../../LICENSE", root))),
]);
