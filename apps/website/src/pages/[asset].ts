import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute } from "astro";

export function getStaticPaths() {
	return [
		"favicon.svg",
		"favicon-32.png",
		"favicon-180.png",
		"favicon-512.png",
	].map((asset) => ({
		params: { asset },
		props: {
			file: join(process.cwd(), "../../brand/icons", asset),
			type: asset.endsWith(".svg") ? "image/svg+xml" : "image/png",
		},
	}));
}

export const GET: APIRoute = async ({ props }) =>
	new Response(new Uint8Array(await readFile(props.file)), {
		headers: { "Content-Type": props.type },
	});
