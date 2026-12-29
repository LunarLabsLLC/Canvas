import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import type { APIRoute } from "astro";

const resolve = createRequire(import.meta.url).resolve;
export function getStaticPaths() {
	return [
		...[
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
		})),
		...["inter", "manrope", "ibm-plex-mono"].map((font) => ({
			params: { asset: `${font}-license.txt` },
			props: {
				file: join(dirname(resolve(`@fontsource/${font}`)), "LICENSE"),
				type: "text/plain",
			},
		})),
	];
}

export const GET: APIRoute = async ({ props }) =>
	new Response(new Uint8Array(await readFile(props.file)), {
		headers: { "Content-Type": props.type },
	});
