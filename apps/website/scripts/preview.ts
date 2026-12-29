import { createHash } from "node:crypto";
import { basename } from "node:path";
import { exportTheme } from "@lunarlabs/canvas-themes";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import origins from "../../../origins.json";
import { catalog, tools } from "../../playground/src/config/catalog";
import {
	encode,
	type Frame,
	frames,
	select,
} from "../../playground/src/config/share";
import { fontChoices } from "../src/lib/themes/fonts";

const inline = process.argv.includes("--inline");
const outdir = "public/studio/preview";
const served = new URL("/studio/preview/", origins.site).href;
const options = {
	target: "browser",
	minify: true,
	metafile: true,
	define: { "process.env.NODE_ENV": '"production"' },
} as const;
const build = await Bun.build({
	...options,
	entrypoints: [
		...tools.map((tool) => `../playground/src/preview/${tool}.tsx`),
		"../playground/src/preview/frame/first.ts",
	],
	outdir,
	naming: "[name].[ext]",
	format: "iife",
});
const examples = await Bun.build({
	...options,
	entrypoints: catalog.Components.map(
		({ name }) => `src/generated/studio/${name}.tsx`,
	),
	format: "cjs",
	external: ["react", "react/jsx-runtime", "react-dom"],
});
for (const { success, logs } of [build, examples])
	if (!success) throw new AggregateError(logs, "Studio preview failed");
await Bun.write(
	"src/generated/preview-inputs.json",
	JSON.stringify(
		[build, examples].flatMap(({ metafile }) =>
			Object.keys(metafile?.inputs ?? {}),
		),
	),
);
const components = await Promise.all(
	examples.outputs.map(async (output) => {
		const name = basename(output.path, ".js");
		const code = `defineExample("${name}",(module,require)=>{${await output.text()}\n});`;
		await Bun.write(`${outdir}/components/${name}.js`, code);
		return code;
	}),
);

const shared = [
	import.meta.resolve("@lunarlabs/canvas-css/canvas.min.css"),
	"src/styles/motion.css",
	"src/styles/sample.css",
	"../playground/src/styles/preview.css",
];
const styles = await Promise.all(
	shared.map((path) =>
		Bun.file(path.startsWith("file:") ? new URL(path) : path).text(),
	),
);
await Bun.write(`${outdir}/preview.css`, styles.join("\n"));
const faces = new Map<string, string>();
for (const choice of new Set(Object.values(fontChoices).flat())) {
	if (!choice.source) continue;
	const face = choice.source;
	const weights = face.includes("mono")
		? [400]
		: [400, 500, 600, face === "ibm-plex-sans" ? 700 : 800];
	const css = await Promise.all(
		weights.map(async (weight) => {
			const file = import.meta.resolve(
				`@fontsource/${face}/files/${face}-latin-${weight}-normal.woff2`,
			);
			const data = Buffer.from(
				await Bun.file(new URL(file)).arrayBuffer(),
			).toString("base64");
			return `@font-face{font-family:"${choice.label}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
		}),
	);
	faces.set(face, css.join("\n"));
	await Bun.write(`${outdir}/${face}.css`, css.join("\n"));
}

const css = inline
	? `<style>${styles.join("\n")}</style>${Array.from(faces, ([name, sheet]) => `<style id="${name}">${sheet}</style>`).join("")}`
	: '<link rel="stylesheet" href="preview.css">';
const button = select("Components", "button");
const { default: Button } = await import("../src/generated/studio/button");
const configs = (Object.keys(frames) as Frame[]).flatMap((frame) =>
	[false, true].map((dark) => encode({ ...button, frame, dark })),
);
const first = `<template id="first" data-configs="${configs.join(" ")}">${renderToStaticMarkup(createElement(Button, { values: button.values as Parameters<typeof Button>[0]["values"] }))}</template>`;
for (const tool of tools) {
	const scripts = inline
		? [
				await Bun.file(`${outdir}/${tool}.js`).text(),
				...(tool === "Components" ? components : []),
			].map((script) => script.replaceAll("</script", "<\\/script"))
		: [];
	const policy = inline
		? scripts
				.map(
					(script) =>
						`'sha256-${createHash("sha256").update(script).digest("base64")}'`,
				)
				.join(" ")
		: `'self' ${served}`;
	const instant = !inline && tool === "Components";
	await Bun.write(
		`${outdir}/${tool}.html`,
		`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${policy}; style-src 'self' 'unsafe-inline'${inline ? "" : ` ${served}`}; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tool} preview · Canvas Studio</title>
${css}
<style id="theme">${instant ? exportTheme(button.theme, "css").content : ""}</style>
</head>
<body>
<main><h1><a href="/studio/">Canvas Studio</a></h1></main>
${instant ? first : ""}
${inline ? scripts.map((script) => `<script>${script}</script>`).join("\n") : `<script src="${instant ? "first" : tool}.js"></script>`}
</body>
</html>`,
	);
}
