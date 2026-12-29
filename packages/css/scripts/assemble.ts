import { systemCss } from "@lunarlabs/canvas-themes";
import { primitivesCss } from "@lunarlabs/canvas-tokens";
import { transform } from "lightningcss";

const source = new URL("../src/", import.meta.url);

const read = async (pattern: string) => {
	const paths = [...new Bun.Glob(pattern).scanSync(source.pathname)].sort();
	const sheets = await Promise.all(
		paths.map((path) => Bun.file(new URL(path, source)).text()),
	);
	return sheets.join("\n");
};

export async function canvasCss(): Promise<string> {
	const layers = {
		reset: await read("reset.css"),
		tokens: `${primitivesCss()}\n${systemCss()}`,
		base: await read("base.css"),
		components: await read("components/**/*.css"),
	};
	const names = Object.keys(layers).map((name) => `canvas.${name}`);
	return [
		`@layer ${names.join(", ")};\n`,
		...Object.entries(layers).map(
			([name, css]) => `@layer canvas.${name} {\n${css}}\n`,
		),
	].join("\n");
}

export function minify(css: string): string {
	const { code, warnings } = transform({
		filename: "canvas.css",
		code: Buffer.from(css),
		minify: true,
	});
	if (warnings.length > 0)
		throw new Error(warnings.map(({ message }) => message).join("\n"));
	return code.toString();
}
