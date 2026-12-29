import { type BackgroundOptions, paint } from "../internal/background.js";

export function geometricPattern(
	element: HTMLElement,
	options: BackgroundOptions = {},
) {
	return paint(
		element,
		options,
		(ctx, { width, height, time, colors }) => {
			const side = 96;
			ctx.globalAlpha = 0.25;
			for (const [layer, color] of colors.entries()) {
				ctx.fillStyle = color;
				ctx.beginPath();
				for (let x = -1; x * side < width + side; x++) {
					for (let y = -1; y * side < height + side; y++) {
						const angle =
							(layer * Math.PI * 2) / 3 +
							0.58 * Math.sin(time * 0.7 + (x - y) * 0.72);
						const cx = x * side + ((y % 2) * side) / 2;
						const cy = y * side;
						const dx = 44 * Math.cos(angle);
						const dy = 44 * Math.sin(angle);
						ctx.moveTo(cx, cy);
						ctx.lineTo(cx + dx, cy + dy);
						ctx.lineTo(cx + dx - dy * 0.46, cy + dy + dx * 0.46);
						ctx.closePath();
					}
				}
				ctx.fill();
			}
		},
		192_000,
	);
}
