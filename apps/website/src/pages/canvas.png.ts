import { readFile } from "node:fs/promises";
import { palette, steps } from "@lunarlabs/canvas-tokens";
import sharp from "sharp";

export async function GET() {
	const logo = await readFile("../../brand/logo/light.svg");
	const image = await sharp({
		create: { width: 1200, height: 630, channels: 3, background: "white" },
	})
		.composite([
			{
				input: await sharp(logo, { density: 192 })
					.resize({ width: 768 })
					.png()
					.toBuffer(),
				left: 216,
				top: 200,
			},
			...steps.map((step, i) => ({
				input: {
					create: {
						width: 110,
						height: 72,
						channels: 3 as const,
						background: palette.primary[step].hex,
					},
				},
				left: i * 110,
				top: 558,
			})),
		])
		.png()
		.toBuffer();
	return new Response(new Uint8Array(image), {
		headers: { "Content-Type": "image/png" },
	});
}
