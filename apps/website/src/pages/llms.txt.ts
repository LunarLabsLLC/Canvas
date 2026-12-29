import type { APIRoute } from "astro";
import origins from "../../../../origins.json";
import blocks from "../generated/blocks.json";
import {
	components,
	contributing,
	guides,
	repository,
	sections,
	themeEditor,
} from "../lib/catalog";
import { examples } from "../lib/examples";
import { list } from "../lib/markdown/format";
import { markdownPath } from "../lib/markdown/path";
import { effects } from "../lib/motion";

interface Manifest {
	name: string;
	description?: string;
}

const manifests = Object.entries(
	import.meta.glob<Manifest>("../../../../packages/*/package.json", {
		import: "default",
		eager: true,
	}),
);

const documented = {
	Documentation: guides,
	"React components": components,
	"CSS components": examples,
	Motion: effects,
	Blocks: blocks,
	Contributing: contributing,
};

const link = (title: string, url: string | URL, description?: string) =>
	`[${title}](${url})${description ? `: ${description}` : ""}`;

export const GET: APIRoute = ({ site }) => {
	const packages = manifests.map(([path, { name, description }]) =>
		link(
			name,
			`${repository}/tree/main/packages/${path.split("/").at(-2)}`,
			description,
		),
	);
	const pages = [
		link(
			"Full text",
			new URL("/llms-full.txt", site),
			"Every docs page and block in one file.",
		),
		...[...sections, themeEditor].map(({ title, href, description }) =>
			link(title, new URL(href, site), description),
		),
	];
	return new Response(
		[
			"# Canvas",
			"> Canvas is a free, open-source library of React and CSS components, icons, motion effects, themes and page blocks for your projects. Try them in Canvas Studio. Install the packages from npm, or add source files with `npx @lunarlabs/canvas`. Free under the LunarLabs Open Source License.",
			...Object.entries(documented).flatMap(([heading, entries]) => [
				`## ${heading}`,
				list(
					entries.map(({ title, href, description }) =>
						link(title, new URL(markdownPath(href), site), description),
					),
				),
			]),
			"## Registry",
			list([
				link(
					"Item index",
					`${origins.registry}/index.json`,
					"Every component, style, icon set, theme and block.",
				),
			]),
			"## Packages",
			list(packages),
			"## Optional",
			`${list(pages)}\n`,
		].join("\n\n"),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
};
