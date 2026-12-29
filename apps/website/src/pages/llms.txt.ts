import type { APIRoute } from "astro";
import { pages, repository } from "../lib/catalog";

export const GET: APIRoute = ({ site }) => {
	const packages = ["tokens", "themes", "css", "icons"];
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
			"## Documentation",
			...pages.map(
				(page) =>
					`- [${page.title}](${new URL(page.href, site)}): ${page.description}`,
			),
			`- [Icons](${new URL("/icons/", site)})`,
			"",
		].join("\n"),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
};
