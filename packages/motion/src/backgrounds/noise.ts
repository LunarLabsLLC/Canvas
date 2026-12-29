import { type BackgroundOptions, paint, wash } from "../internal/background.js";

export function noise(element: HTMLElement, options: BackgroundOptions = {}) {
	let pattern: CanvasPattern | null = null;
	let palette = "";
	return paint(
		element,
		{ ...options, fps: Math.min(options.fps ?? 12, 12) },
		(ctx, { width, height, time, colors }) => {
			if (!pattern || palette !== colors.join()) {
				const tile = element.ownerDocument.createElement("canvas");
				tile.width = tile.height = 192;
				const grain = tile.getContext("2d");
				if (!grain) return;
				const pixels = grain.createImageData(tile.width, tile.height);
				for (let i = 3; i < pixels.data.length; i += 4)
					pixels.data[i] = Math.random() * 88;
				grain.putImageData(pixels, 0, 0);
				grain.globalCompositeOperation = "source-in";
				grain.fillStyle = colors[1];
				grain.fillRect(0, 0, 192, 192);
				pattern = ctx.createPattern(tile, "repeat");
				palette = colors.join();
				ctx.canvas.style.backgroundImage = wash(colors, 16);
			}
			if (!pattern) return;
			ctx.translate(Math.floor(time * 10) % 192, Math.floor(time * 6) % 192);
			ctx.fillStyle = pattern;
			ctx.fillRect(-192, -192, width + 192, height + 192);
		},
		240_000,
	);
}
