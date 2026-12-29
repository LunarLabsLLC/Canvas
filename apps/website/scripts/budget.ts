import { gzipSync } from "node:zlib";

const site = "http://canvas.test";
const pages = {
	"/": { limit: 12, html: ["/"], lazy: () => false },
	"/studio/": {
		limit: 120,
		html: ["/studio/", "/studio/preview/Components.html"],
		lazy: (path: string, code: string) =>
			path.includes("/button.") && code.includes("function Demo("),
	},
	"/icons/": {
		limit: 40,
		html: ["/icons/"],
		lazy: (path: string) => path.includes("/linear."),
	},
	"/docs/react/button/": {
		limit: 85,
		html: ["/docs/react/button/"],
		lazy: () => false,
	},
};
const scanner = new Bun.Transpiler({ loader: "js" });
const read = (path: string) =>
	Bun.file(`dist${path.endsWith("/") ? `${path}index.html` : path}`).text();
const resolve = (path: string, from: string) =>
	new URL(path, site + from).pathname;

const report: Record<string, string[]> = {};
const over: string[] = [];
for (const [page, { limit, html, lazy }] of Object.entries(pages)) {
	const loaded = new Map<string, number>();
	const visit = async (path: string) => {
		if (loaded.has(path)) return;
		loaded.set(path, 0);
		const code = await read(path);
		loaded.set(path, gzipSync(code, { level: 9 }).length);
		for (const { kind, path: target } of scanner.scanImports(code)) {
			const next = resolve(target, path);
			if (
				kind === "import-statement" ||
				(kind === "dynamic-import" && lazy(next, await read(next)))
			)
				await visit(next);
		}
	};
	for (const path of html)
		for (const [, script = ""] of (await read(path)).matchAll(
			/(?:src|url)="([^"]+\.js)"/g,
		))
			await visit(resolve(script, path));
	const size =
		Array.from(loaded.values()).reduce((sum, bytes) => sum + bytes, 0) / 1024;
	report[page] = [...loaded.keys()].sort();
	console.log(
		`${page} loads ${size.toFixed(1)} KiB of JavaScript, gzip (limit ${limit})`,
	);
	if (size >= limit) over.push(page);
}
await Bun.write(".astro/first-load.json", JSON.stringify(report, null, "\t"));
if (over.length)
	throw new Error(`JavaScript budget exceeded: ${over.join(", ")}`);
