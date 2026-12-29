import type { APIRoute } from "astro";
import { markdownPages } from "../lib/markdown/pages";

export const getStaticPaths = () =>
	markdownPages.map(({ path, text }) => ({
		params: { page: path.slice(1, -".md".length) },
		props: { text },
	}));

export const GET: APIRoute = ({ props }) =>
	new Response(props.text, {
		headers: { "Content-Type": "text/markdown; charset=utf-8" },
	});
