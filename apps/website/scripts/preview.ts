import { createHash } from "node:crypto";
import { tools } from "../../playground/src/config/catalog";
import { fontChoices } from "../src/lib/themes/fonts";

const inline = process.argv.includes("--inline");
const outdir = "public/studio/preview";
const entrypoints = tools.map(
	(tool) => `../playground/src/preview/${tool}.tsx`,
);
const build = await Bun.build({
	entrypoints,
	outdir,
	target: "browser",
	format: "iife",
	minify: true,
	define: { "process.env.NODE_ENV": '"production"' },
});
if (!build.success)
	throw new AggregateError(build.logs, "Studio preview failed");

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
for (const tool of tools) {
	const script = inline
		? (await Bun.file(`${outdir}/${tool}.js`).text()).replaceAll(
				"</script",
				"<\\/script",
			)
		: "";
	const policy = inline
		? `sha256-${createHash("sha256").update(script).digest("base64")}`
		: "self";
	await Bun.write(
		`${outdir}/${tool}.html`,
		`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src '${policy}'; style-src 'self' 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tool} preview · Canvas Studio</title>
${css}
<style id="theme"></style>
</head>
<body>
<main><h1><a href="/studio/">Canvas Studio</a></h1></main>
${inline ? `<script>${script}</script>` : `<script src="${tool}.js"></script>`}
</body>
</html>`,
	);
}
