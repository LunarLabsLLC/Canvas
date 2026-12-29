import blocks from "../../generated/blocks.json";
import { pages } from "../catalog";
import { documents } from "./documents";
import { markdownPath } from "./path";
import { guideMarkdown } from "./prose";

const sources = [...pages, ...blocks];
const known = new Set<string>(sources.map(({ href }) => href));

const linkMarkdown = (text: string) =>
	text.replace(/(?<=\]\()\/[^)\s]*/g, (link) =>
		known.has(link.replace(/#.*/, "")) ? markdownPath(link) : link,
	);

export const markdownPages = await Promise.all(
	sources.map(async (page) => ({
		href: page.href,
		path: markdownPath(page.href),
		text: `${linkMarkdown(documents[page.href] ?? (await guideMarkdown(page)))}\n`,
	})),
);
