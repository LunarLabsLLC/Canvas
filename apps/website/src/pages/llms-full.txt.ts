import type { APIRoute } from "astro";
import { markdownPages } from "../lib/markdown/pages";

export const GET: APIRoute = ({ site }) =>
	new Response(
		markdownPages
			.map(({ path, text }) => `Source: ${new URL(path, site)}\n\n${text}`)
			.join("\n---\n\n"),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
