import { createHash } from "node:crypto";
import { Glob } from "bun";

const element = /<script([^>]*)>([\s\S]*?)<\/script>/g;
const start = '<meta charset="utf-8">';

export function secure(html: string) {
	const hashes = new Set(
		[...html.matchAll(element)].flatMap(([, attributes = "", code = ""]) =>
			/\ssrc=/.test(attributes)
				? []
				: [`'sha256-${createHash("sha256").update(code).digest("base64")}'`],
		),
	);
	const policy = [
		"default-src 'none'",
		`script-src ${["'self'", ...hashes].join(" ")}`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: blob:",
		"font-src 'self' data:",
		"connect-src 'self'",
		"frame-src 'self'",
		"base-uri 'none'",
		"form-action 'self'",
	].join("; ");
	if (!html.includes(start)) throw new Error(`The page has no ${start}`);
	return html.replace(
		start,
		`${start}<meta http-equiv="Content-Security-Policy" content="${policy}">`,
	);
}

if (import.meta.main)
	for await (const path of new Glob("dist/**/*.html").scan()) {
		const html = await Bun.file(path).text();
		if (!html.includes("Content-Security-Policy"))
			await Bun.write(path, secure(html));
	}
