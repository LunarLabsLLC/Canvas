import { fence } from "./format";

export const blockNote =
	"Use the generated `canvas/canvas.css`. Replace the sample content and destinations before publishing.";

export interface Block {
	slug: string;
	title: string;
	description: string;
	accessibility: string[];
	dependencies: string[];
	html: boolean;
	shared: string[];
}

export const blockMarkdown = (
	block: Block,
	source: { tsx: string; css: string; html?: string; base: string },
	shared: { path: string; code: string }[],
) =>
	[
		`# ${block.title}`,
		block.description,
		"## Install",
		fence("sh", `canvas add block/${block.slug}`),
		...(block.html ? [fence("sh", `canvas add html/${block.slug}`)] : []),
		blockNote,
		"## React dependencies",
		["React 19+", ...block.dependencies].join(", "),
		...block.accessibility,
		"## Source",
		fence("tsx", source.tsx),
		...(source.html ? ["### HTML and CSS", fence("html", source.html)] : []),
		...shared.flatMap(({ path, code }) => [
			`### ${path}`,
			fence(path.endsWith(".css") ? "css" : "tsx", code),
		]),
		"### Section styles",
		fence("css", source.css),
		"### Shared styles",
		fence("css", source.base),
	].join("\n\n");
