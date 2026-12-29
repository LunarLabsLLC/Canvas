import type { APIRoute } from "astro";
import origins from "../../../../origins.json";
import { components, contributing, guides, repository } from "../lib/catalog";
import { examples } from "../lib/examples";
import { effects } from "../lib/motion";

export const GET: APIRoute = ({ site }) => {
	const packages = ["tokens", "themes", "css", "ui", "icons", "motion"];
	const sections = {
		Documentation: guides,
		Motion: effects,
		"React components": components,
		"CSS components": examples,
		Contributing: contributing,
	};
	return new Response(
		[
			"# Canvas by LunarLabs",
			"",
			"> Local workspace packages. Build and link from source before use.",
			"",
			"## Packages",
			...packages.map(
				(name) =>
					`- [@lunarlabs/canvas-${name}](${repository}/tree/main/packages/${name})`,
			),
			"",
			...Object.entries(sections).flatMap(([heading, pages]) => [
				`## ${heading}`,
				...pages.map(
					(page) =>
						`- [${page.title}](${new URL(page.href, site)}): ${page.description}`,
				),
				"",
			]),
			"## Icons",
			`- [Icons](${new URL("/icons/", site)})`,
			"",
			"## Registry",
			`- [Item index](${origins.registry}/index.json): Every component, style, icon set, theme and block.`,
			"",
		].join("\n"),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
};
